import { useState, useEffect, useRef } from 'react';
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import Editor from '@monaco-editor/react';
import { initializeBlocklyBlocks, CARD_CREATOR_TOOLBOX } from '../data/blocklyBlocks';
import { validateEffectDsl, generateEffectDescription, EffectAction } from '../data/effectDsl';
import { useAuth } from '../context/AuthContext';

interface CardCreatorProps {
  onClose: () => void;
  onCardCreated?: () => void;
}

const CARD_TYPES = [
  { value: 'attack', label: 'Attack', color: '#e74c3c' },
  { value: 'defense', label: 'Defense', color: '#3498db' },
  { value: 'healing', label: 'Healing', color: '#27ae60' },
  { value: 'steal', label: 'Steal', color: '#f39c12' },
  { value: 'special', label: 'Special', color: '#9b59b6' },
  { value: 'wildcard', label: 'Wildcard', color: '#e91e63' },
];

const TYPE_COLORS: Record<string, { bg: string; border: string; glow: string; accent: string }> = {
  attack: { bg: '#e74c3c', border: '#ff6b6b', glow: 'rgba(231, 76, 60, 0.5)', accent: '#c0392b' },
  steal: { bg: '#f39c12', border: '#ffd93d', glow: 'rgba(243, 156, 18, 0.5)', accent: '#d68910' },
  healing: { bg: '#27ae60', border: '#6bcf7f', glow: 'rgba(39, 174, 96, 0.5)', accent: '#1e8449' },
  defense: { bg: '#3498db', border: '#74b9ff', glow: 'rgba(52, 152, 219, 0.5)', accent: '#2980b9' },
  special: { bg: '#9b59b6', border: '#c39bd3', glow: 'rgba(155, 89, 182, 0.5)', accent: '#8e44ad' },
  wildcard: { bg: '#ff6b6b', border: '#fff', glow: 'rgba(255, 255, 255, 0.6)', accent: '#e74c3c' },
};

const TYPE_ICONS: Record<string, string> = {
  attack: '⚔️',
  steal: '🫳',
  healing: '💚',
  defense: '🛡️',
  special: '✨',
  wildcard: '🎲',
};

interface CardTemplate {
  name: string;
  type: string;
  description: string;
  actionCost: number;
  effectDsl: EffectAction[];
  icon: string;
}

const CARD_TEMPLATES: CardTemplate[] = [
  {
    name: 'Quick Strike',
    type: 'attack',
    description: 'Deal 1 damage to an opponent.',
    actionCost: 1,
    effectDsl: [{ action: 'damage', target: 'opponent', amount: 1 }],
    icon: '👆',
  },
  {
    name: 'Heavy Blow',
    type: 'attack',
    description: 'Deal 3 damage to an opponent.',
    actionCost: 2,
    effectDsl: [{ action: 'damage', target: 'opponent', amount: 3 }],
    icon: '💥',
  },
  {
    name: 'Bean Snatcher',
    type: 'steal',
    description: 'Steal 2 beans from an opponent.',
    actionCost: 1,
    effectDsl: [{ action: 'steal', target: 'opponent', amount: 2 }],
    icon: '🫳',
  },
  {
    name: 'Healing Touch',
    type: 'healing',
    description: 'Take 3 beans from the can.',
    actionCost: 1,
    effectDsl: [{ action: 'takeFromCan', target: 'self', amount: 3 }],
    icon: '💚',
  },
  {
    name: 'Card Draw',
    type: 'healing',
    description: 'Draw 2 cards.',
    actionCost: 1,
    effectDsl: [{ action: 'draw', amount: 2 }],
    icon: '🃏',
  },
  {
    name: 'Skip Turn',
    type: 'special',
    description: 'Skip an opponent\'s turn.',
    actionCost: 2,
    effectDsl: [{ action: 'skipTurn', target: 'opponent' }],
    icon: '⏭️',
  },
  {
    name: 'Combo Attack',
    type: 'attack',
    description: 'Deal 2 damage and steal 1 bean.',
    actionCost: 2,
    effectDsl: [
      { action: 'damage', target: 'opponent', amount: 2 },
      { action: 'steal', target: 'opponent', amount: 1 },
    ],
    icon: '⚡',
  },
  {
    name: 'Ghost Revenge',
    type: 'special',
    description: 'If ghost: steal 3 beans. Otherwise: steal 1 bean.',
    actionCost: 1,
    effectDsl: [
      { action: 'steal', target: 'opponent', amount: 3, condition: { type: 'if_ghost' } },
      { action: 'steal', target: 'opponent', amount: 1 },
    ],
    icon: '👻',
  },
];

function CardPreview({ name, type, actionCost, description }: { name: string; type: string; actionCost: number; description: string }) {
  const colors = TYPE_COLORS[type] || TYPE_COLORS.attack;
  const icon = TYPE_ICONS[type] || '🎴';
  const isWildcard = type === 'wildcard';
  
  return (
    <div style={{
      width: '140px',
      height: '200px',
      borderRadius: '12px',
      padding: '10px',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      background: isWildcard
        ? 'linear-gradient(135deg, #ff6b6b, #ffd93d, #6bcf7f, #74b9ff, #c39bd3, #ff6b6b)'
        : `linear-gradient(135deg, ${colors.bg} 0%, ${colors.accent} 100%)`,
      backgroundSize: isWildcard ? '300% 300%' : undefined,
      animation: isWildcard ? 'rainbowShift 3s ease infinite' : undefined,
      border: `3px solid ${colors.border}`,
      boxShadow: `0 4px 15px ${colors.glow}, inset 0 1px 0 rgba(255,255,255,0.2)`,
      margin: '0 auto',
    }}>
      <div style={{
        position: 'absolute',
        top: '6px',
        right: '8px',
        background: 'rgba(0,0,0,0.4)',
        borderRadius: '6px',
        padding: '2px 6px',
        fontSize: '10px',
        color: '#fff',
        fontWeight: 'bold',
      }}>
        {actionCost}⚡
      </div>
      
      <div style={{
        fontSize: '28px',
        textAlign: 'center',
        marginBottom: '6px',
        textShadow: '0 2px 4px rgba(0,0,0,0.3)',
      }}>
        {icon}
      </div>
      
      <div style={{
        fontSize: '11px',
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#fff',
        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
        marginBottom: '4px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {name}
      </div>
      
      <div style={{
        fontSize: '9px',
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        padding: '2px 4px',
        background: 'rgba(0,0,0,0.2)',
        borderRadius: '4px',
        marginBottom: '6px',
      }}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </div>
      
      <div style={{
        flex: 1,
        background: 'rgba(0,0,0,0.25)',
        borderRadius: '6px',
        padding: '6px',
        overflow: 'hidden',
      }}>
        <div style={{
          fontSize: '8px',
          color: 'rgba(255,255,255,0.9)',
          lineHeight: '1.3',
          textAlign: 'center',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 5,
          WebkitBoxOrient: 'vertical',
        }}>
          {description || 'No effects configured'}
        </div>
      </div>
    </div>
  );
}

export default function CardCreator({ onClose, onCardCreated }: CardCreatorProps) {
  const { user } = useAuth();
  const [cardName, setCardName] = useState('');
  const [cardDescription, setCardDescription] = useState('');
  const [cardType, setCardType] = useState<string>('attack');
  const [actionCost, setActionCost] = useState(1);
  const [useAdvancedCode, setUseAdvancedCode] = useState(false);
  const [advancedCode, setAdvancedCode] = useState('[\n  { "action": "damage", "amount": 2, "target": "opponent" }\n]');
  const [blocklyXml, setBlocklyXml] = useState('');
  const [effectDsl, setEffectDsl] = useState<EffectAction[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [myCards, setMyCards] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'create' | 'my-cards'>('create');
  const [editingCard, setEditingCard] = useState<any>(null);
  const [listingModal, setListingModal] = useState<{ card: any; price: number } | null>(null);
  const [listingPrice, setListingPrice] = useState(100);
  
  const blocklyDiv = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const blocksInitialized = useRef(false);

  useEffect(() => {
    if (!blocksInitialized.current) {
      initializeBlocklyBlocks();
      blocksInitialized.current = true;
    }
  }, []);

  useEffect(() => {
    if (blocklyDiv.current && !workspaceRef.current && !useAdvancedCode) {
      const beanBlastTheme = Blockly.Theme.defineTheme('beanBlast', {
        name: 'beanBlast',
        base: Blockly.Themes.Classic,
        componentStyles: {
          workspaceBackgroundColour: '#1a1a2e',
          toolboxBackgroundColour: '#16213e',
          flyoutBackgroundColour: '#0f3460',
          scrollbarColour: '#4a4a6a',
        },
      } as any);
      
      workspaceRef.current = Blockly.inject(blocklyDiv.current, {
        toolbox: CARD_CREATOR_TOOLBOX,
        grid: { spacing: 20, length: 3, colour: '#444', snap: true },
        zoom: { controls: true, wheel: true, startScale: 1.0, maxScale: 2, minScale: 0.5 },
        trashcan: true,
        theme: beanBlastTheme,
      });

      workspaceRef.current.addChangeListener(() => {
        if (workspaceRef.current) {
          const xml = Blockly.Xml.workspaceToDom(workspaceRef.current);
          setBlocklyXml(Blockly.Xml.domToText(xml));
          
          try {
            let code = javascriptGenerator.workspaceToCode(workspaceRef.current);
            
            // If code doesn't start with [, wrap it in an array
            code = code.trim();
            if (code && !code.startsWith('[')) {
              code = '[' + code + ']';
            }
            
            // Clean up trailing commas and double commas
            let cleanedCode = code
              .replace(/,\s*]/g, ']')
              .replace(/,\s*,/g, ',')
              .replace(/\[\s*,/g, '[');
            
            if (cleanedCode && cleanedCode !== '[]' && cleanedCode !== '') {
              const parsed = JSON.parse(cleanedCode);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setEffectDsl(parsed);
                const validation = validateEffectDsl(parsed);
                setValidationErrors(validation.errors);
              } else {
                setEffectDsl([]);
                setValidationErrors(['Add some effect blocks to your card']);
              }
            } else {
              setEffectDsl([]);
              setValidationErrors(['Add some effect blocks to your card']);
            }
          } catch (e) {
            console.error('Blockly parse error:', e);
            setValidationErrors(['Invalid block configuration - try rearranging blocks']);
          }
        }
      });
    }

    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
        workspaceRef.current = null;
      }
    };
  }, [useAdvancedCode]);

  useEffect(() => {
    if (useAdvancedCode) {
      try {
        const parsed = JSON.parse(advancedCode);
        setEffectDsl(parsed);
        const validation = validateEffectDsl(parsed);
        setValidationErrors(validation.errors);
      } catch (e) {
        setValidationErrors(['Invalid JSON syntax']);
      }
    }
  }, [advancedCode, useAdvancedCode]);

  useEffect(() => {
    fetchMyCards();
  }, []);

  const fetchMyCards = async () => {
    try {
      const response = await fetch('/api/custom-cards/my-cards', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setMyCards(data.cards || []);
      }
    } catch (e) {
      console.error('Failed to fetch cards:', e);
    }
  };

  const handleSave = async (submitForReview = false) => {
    if (!cardName.trim()) {
      setValidationErrors(['Please enter a card name']);
      return;
    }
    
    if (validationErrors.length > 0) {
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/custom-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: cardName,
          description: cardDescription || generateEffectDescription(effectDsl),
          cardType,
          actionCost,
          blocklyXml: useAdvancedCode ? null : blocklyXml,
          effectCode: useAdvancedCode ? advancedCode : null,
          effectDsl,
          useAdvancedCode,
          submitForReview,
        }),
      });

      if (response.ok) {
        fetchMyCards();
        onCardCreated?.();
        if (submitForReview) {
          alert('Card submitted for review!');
        } else {
          alert('Card saved as draft!');
        }
        setCardName('');
        setCardDescription('');
        setEffectDsl([]);
        if (workspaceRef.current) {
          workspaceRef.current.clear();
        }
      } else {
        const error = await response.json();
        setValidationErrors([error.error || 'Failed to save card']);
      }
    } catch (e) {
      setValidationErrors(['Network error saving card']);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!confirm('Delete this card?')) return;
    
    try {
      const response = await fetch(`/api/custom-cards/${cardId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.ok) {
        fetchMyCards();
      }
    } catch (e) {
      console.error('Failed to delete card:', e);
    }
  };

  const handleEditCard = (card: any) => {
    setCardName(card.name);
    setCardDescription(card.description || '');
    setCardType(card.cardType);
    setActionCost(card.actionCost);
    setEffectDsl(card.effectDsl || []);
    setEditingCard(card);
    
    if (card.useAdvancedCode) {
      setUseAdvancedCode(true);
      setAdvancedCode(JSON.stringify(card.effectDsl, null, 2));
    } else {
      setUseAdvancedCode(false);
      if (card.blocklyXml && workspaceRef.current) {
        try {
          workspaceRef.current.clear();
          const xml = Blockly.utils.xml.textToDom(card.blocklyXml);
          Blockly.Xml.domToWorkspace(xml, workspaceRef.current);
        } catch (e) {
          console.error('Failed to load Blockly XML:', e);
        }
      }
    }
    
    setActiveTab('create');
  };

  const handleUpdateCard = async (submitForReview = false) => {
    if (!editingCard) return;
    if (!cardName.trim()) {
      setValidationErrors(['Please enter a card name']);
      return;
    }
    if (validationErrors.length > 0) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/custom-cards/${editingCard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: cardName,
          description: cardDescription || generateEffectDescription(effectDsl),
          cardType,
          actionCost,
          blocklyXml: useAdvancedCode ? null : blocklyXml,
          effectCode: useAdvancedCode ? advancedCode : null,
          effectDsl,
          useAdvancedCode,
          status: submitForReview ? 'pending' : 'draft',
        }),
      });

      if (response.ok) {
        fetchMyCards();
        onCardCreated?.();
        alert(submitForReview ? 'Card submitted for review!' : 'Card updated!');
        setCardName('');
        setCardDescription('');
        setEffectDsl([]);
        setEditingCard(null);
        if (workspaceRef.current) {
          workspaceRef.current.clear();
        }
      } else {
        const error = await response.json();
        setValidationErrors([error.error || 'Failed to update card']);
      }
    } catch (e) {
      setValidationErrors(['Network error updating card']);
    } finally {
      setSaving(false);
    }
  };

  const handleListOnMarketplace = async () => {
    if (!listingModal) return;
    
    try {
      const response = await fetch('/api/marketplace/list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          cardId: listingModal.card.id,
          price: listingPrice,
        }),
      });

      if (response.ok) {
        alert('Card listed on marketplace!');
        setListingModal(null);
        fetchMyCards();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to list card');
      }
    } catch (e) {
      alert('Network error listing card');
    }
  };

  const cancelEdit = () => {
    setEditingCard(null);
    setCardName('');
    setCardDescription('');
    setEffectDsl([]);
    setValidationErrors([]);
    if (workspaceRef.current) {
      workspaceRef.current.clear();
    }
  };

  const selectedType = CARD_TYPES.find(t => t.value === cardType);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        borderRadius: '16px',
        width: '95%',
        maxWidth: '1400px',
        height: '90vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '2px solid #3a3a5a',
      }}>
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #3a3a5a',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '24px' }}>
            {editingCard ? `Editing: ${editingCard.name}` : 'Card Creator'}
          </h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setActiveTab('create')}
              style={{
                padding: '10px 20px',
                background: activeTab === 'create' ? '#FF6B35' : '#2a2a4a',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              Create Card
            </button>
            <button
              onClick={() => setActiveTab('my-cards')}
              style={{
                padding: '10px 20px',
                background: activeTab === 'my-cards' ? '#FF6B35' : '#2a2a4a',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              My Cards ({myCards.length})
            </button>
            <button
              onClick={onClose}
              style={{
                padding: '10px 20px',
                background: '#c0392b',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>

        {activeTab === 'create' ? (
          <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            <div style={{
              width: '300px',
              padding: '20px',
              borderRight: '1px solid #3a3a5a',
              overflowY: 'auto',
            }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: '#aaa', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Quick Templates</label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(2, 1fr)', 
                  gap: '8px',
                  maxHeight: '200px',
                  overflowY: 'auto',
                  padding: '4px',
                }}>
                  {CARD_TEMPLATES.map((template, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setCardName(template.name);
                        setCardType(template.type);
                        setCardDescription(template.description);
                        setActionCost(template.actionCost);
                        setEffectDsl(template.effectDsl);
                        setAdvancedCode(JSON.stringify(template.effectDsl, null, 2));
                      }}
                      style={{
                        padding: '10px 8px',
                        background: `${TYPE_COLORS[template.type]?.bg || '#2a2a4a'}20`,
                        border: `1px solid ${TYPE_COLORS[template.type]?.border || '#3a3a5a'}50`,
                        borderRadius: '8px',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '11px',
                        textAlign: 'left',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = `${TYPE_COLORS[template.type]?.bg || '#2a2a4a'}40`;
                        e.currentTarget.style.transform = 'scale(1.02)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = `${TYPE_COLORS[template.type]?.bg || '#2a2a4a'}20`;
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      <span style={{ fontSize: '16px' }}>{template.icon}</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {template.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ 
                height: '1px', 
                background: 'linear-gradient(90deg, transparent, #3a3a5a, transparent)',
                margin: '16px 0',
              }} />

              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: '#aaa', display: 'block', marginBottom: '5px' }}>Card Name</label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Enter card name..."
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: '#2a2a4a',
                    border: '1px solid #3a3a5a',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: '#aaa', display: 'block', marginBottom: '5px' }}>Card Type</label>
                <select
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: '#2a2a4a',
                    border: `2px solid ${selectedType?.color || '#3a3a5a'}`,
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                >
                  {CARD_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: '#aaa', display: 'block', marginBottom: '5px' }}>Action Cost</label>
                <select
                  value={actionCost}
                  onChange={(e) => setActionCost(Number(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: '#2a2a4a',
                    border: '1px solid #3a3a5a',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                >
                  <option value={1}>1 Action</option>
                  <option value={2}>2 Actions</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: '#aaa', display: 'block', marginBottom: '5px' }}>Description (optional)</label>
                <textarea
                  value={cardDescription}
                  onChange={(e) => setCardDescription(e.target.value)}
                  placeholder="Auto-generated from effects..."
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: '#2a2a4a',
                    border: '1px solid #3a3a5a',
                    borderRadius: '8px',
                    color: '#fff',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>

              <div style={{
                padding: '15px',
                background: '#2a2a4a',
                borderRadius: '8px',
                marginBottom: '20px',
              }}>
                <div style={{ color: '#aaa', marginBottom: '10px', fontSize: '14px' }}>Preview Effect:</div>
                <div style={{ color: '#fff', fontSize: '13px' }}>
                  {effectDsl.length > 0 ? generateEffectDescription(effectDsl) : 'No effects configured'}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ color: '#aaa', marginBottom: '10px', fontSize: '14px' }}>Card Preview:</div>
                <CardPreview
                  name={cardName || 'Card Name'}
                  type={cardType}
                  actionCost={actionCost}
                  description={cardDescription || generateEffectDescription(effectDsl)}
                />
              </div>

              {validationErrors.length > 0 && (
                <div style={{
                  padding: '15px',
                  background: '#c0392b33',
                  borderRadius: '8px',
                  border: '1px solid #c0392b',
                  marginBottom: '20px',
                }}>
                  {validationErrors.map((err, i) => (
                    <div key={i} style={{ color: '#e74c3c', fontSize: '13px' }}>{err}</div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {editingCard && (
                  <button
                    onClick={cancelEdit}
                    style={{
                      padding: '12px',
                      background: '#7f8c8d',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  onClick={() => editingCard ? handleUpdateCard(false) : handleSave(false)}
                  disabled={saving || !cardName.trim()}
                  style={{
                    padding: '12px',
                    background: '#2ecc71',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    opacity: saving || !cardName.trim() ? 0.5 : 1,
                  }}
                >
                  {saving ? 'Saving...' : editingCard ? 'Update Draft' : 'Save Draft'}
                </button>
                <button
                  onClick={() => editingCard ? handleUpdateCard(true) : handleSave(true)}
                  disabled={saving || !cardName.trim() || validationErrors.length > 0}
                  style={{
                    padding: '12px',
                    background: '#FF6B35',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: saving || validationErrors.length > 0 ? 'not-allowed' : 'pointer',
                    opacity: saving || !cardName.trim() || validationErrors.length > 0 ? 0.5 : 1,
                  }}
                >
                  Submit for Review
                </button>
              </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{
                padding: '10px 20px',
                borderBottom: '1px solid #3a3a5a',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
              }}>
                <label style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={useAdvancedCode}
                    onChange={(e) => setUseAdvancedCode(e.target.checked)}
                  />
                  Advanced Code Mode
                </label>
                {useAdvancedCode && (
                  <span style={{ color: '#f39c12', fontSize: '13px' }}>
                    Advanced mode requires manual review
                  </span>
                )}
              </div>

              {useAdvancedCode ? (
                <div style={{ flex: 1 }}>
                  <Editor
                    height="100%"
                    defaultLanguage="json"
                    theme="vs-dark"
                    value={advancedCode}
                    onChange={(value) => setAdvancedCode(value || '')}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      formatOnPaste: true,
                    }}
                  />
                </div>
              ) : (
                <div ref={blocklyDiv} style={{ flex: 1, width: '100%' }} />
              )}
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
            {myCards.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>
                You haven't created any cards yet. Start creating!
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                {myCards.map((card) => {
                  const typeInfo = CARD_TYPES.find(t => t.value === card.cardType);
                  return (
                    <div
                      key={card.id}
                      style={{
                        background: '#2a2a4a',
                        borderRadius: '12px',
                        padding: '20px',
                        border: `2px solid ${typeInfo?.color || '#3a3a5a'}`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <h3 style={{ margin: 0, color: '#fff' }}>{card.name}</h3>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          background: card.status === 'approved' ? '#2ecc71' :
                                     card.status === 'pending' ? '#f39c12' :
                                     card.status === 'rejected' ? '#e74c3c' : '#95a5a6',
                          color: '#fff',
                        }}>
                          {card.status}
                        </span>
                      </div>
                      <div style={{ color: typeInfo?.color, fontSize: '13px', marginBottom: '10px' }}>
                        {typeInfo?.label} - {card.actionCost} Action{card.actionCost > 1 ? 's' : ''}
                      </div>
                      <div style={{ color: '#aaa', fontSize: '13px', marginBottom: '15px' }}>
                        {card.description || 'No description'}
                      </div>
                      {card.reviewNotes && (
                        <div style={{
                          padding: '10px',
                          background: '#1a1a2e',
                          borderRadius: '8px',
                          marginBottom: '15px',
                          fontSize: '12px',
                          color: '#f39c12',
                        }}>
                          Review notes: {card.reviewNotes}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {card.status === 'draft' && (
                          <>
                            <button
                              onClick={() => handleEditCard(card)}
                              style={{
                                padding: '8px 12px',
                                background: '#3498db',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '12px',
                              }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteCard(card.id)}
                              style={{
                                padding: '8px 12px',
                                background: '#c0392b',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '12px',
                              }}
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {card.status === 'approved' && (
                          <button
                            onClick={() => {
                              setListingModal({ card, price: 100 });
                              setListingPrice(100);
                            }}
                            style={{
                              padding: '8px 12px',
                              background: '#2ecc71',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px',
                            }}
                          >
                            List on Marketplace
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {listingModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
            borderRadius: '16px',
            padding: '30px',
            maxWidth: '400px',
            width: '90%',
            border: '2px solid #3a3a5a',
          }}>
            <h3 style={{ color: '#fff', marginTop: 0, marginBottom: '20px' }}>
              List on Marketplace
            </h3>
            <div style={{ color: '#aaa', marginBottom: '20px' }}>
              <strong style={{ color: '#fff' }}>{listingModal.card.name}</strong>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ color: '#aaa', display: 'block', marginBottom: '8px' }}>
                Price (50 - 10,000 coins)
              </label>
              <input
                type="number"
                min="50"
                max="10000"
                value={listingPrice}
                onChange={(e) => setListingPrice(Math.max(50, Math.min(10000, parseInt(e.target.value) || 50)))}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#2a2a4a',
                  border: '1px solid #3a3a5a',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '16px',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setListingModal(null)}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#7f8c8d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleListOnMarketplace}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#2ecc71',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                List for {listingPrice} coins
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
