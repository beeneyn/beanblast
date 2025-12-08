interface EffectAction {
  action: string;
  target?: string;
  amount?: number;
  condition?: {
    type: string;
    value?: number;
  };
}

const VALID_ACTIONS = new Set([
  "damage", "heal", "steal", "draw", "addToPot", "addToCan", 
  "takeFromPot", "takeFromCan", "discardCards", "skipTurn", "extraAction", "customCode"
]);

const VALID_TARGETS = new Set(["self", "opponent", "all", "random"]);

const VALID_CONDITIONS = new Set([
  "if_ghost", "if_beans_below", "if_beans_above", "random_chance"
]);

export function validateEffectDslServer(effects: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!Array.isArray(effects)) {
    return { valid: false, errors: ["Effect must be an array of actions"] };
  }
  
  if (effects.length === 0) {
    return { valid: false, errors: ["Card must have at least one effect"] };
  }
  
  if (effects.length > 5) {
    return { valid: false, errors: ["Card cannot have more than 5 effects"] };
  }
  
  let totalDamage = 0;
  let totalHeal = 0;
  
  for (let i = 0; i < effects.length; i++) {
    const effect = effects[i];
    
    if (typeof effect !== 'object' || effect === null) {
      errors.push(`Effect ${i + 1}: Must be an object`);
      continue;
    }
    
    if (!VALID_ACTIONS.has(effect.action)) {
      errors.push(`Effect ${i + 1}: Invalid action "${effect.action}"`);
      continue;
    }
    
    if (effect.target !== undefined && !VALID_TARGETS.has(effect.target)) {
      errors.push(`Effect ${i + 1}: Invalid target "${effect.target}"`);
    }
    
    if (effect.amount !== undefined) {
      if (typeof effect.amount !== "number" || effect.amount < 1 || effect.amount > 5 || !Number.isInteger(effect.amount)) {
        errors.push(`Effect ${i + 1}: Amount must be an integer between 1 and 5`);
      }
    }
    
    if (effect.condition) {
      if (typeof effect.condition !== 'object') {
        errors.push(`Effect ${i + 1}: Condition must be an object`);
      } else {
        if (!VALID_CONDITIONS.has(effect.condition.type)) {
          errors.push(`Effect ${i + 1}: Invalid condition type "${effect.condition.type}"`);
        }
        if (effect.condition.value !== undefined) {
          if (typeof effect.condition.value !== 'number' || effect.condition.value < 0 || effect.condition.value > 100) {
            errors.push(`Effect ${i + 1}: Condition value must be a number between 0 and 100`);
          }
        }
      }
    }
    
    if (effect.action === "damage") {
      totalDamage += effect.amount || 0;
    }
    if (effect.action === "heal") {
      totalHeal += effect.amount || 0;
    }
    
    if (effect.action === "customCode") {
      if (!effect.code || typeof effect.code !== "string") {
        errors.push(`Effect ${i + 1}: Custom code must have a code string`);
      } else {
        const dangerousPatterns = [
          /\beval\b/, /\bFunction\b/, /\bimport\b/, /\brequire\b/,
          /\bfetch\b/, /\bXMLHttpRequest\b/, /\bwindow\b/, /\bdocument\b/,
          /\bprocess\b/, /\bglobal\b/, /\blocalStorage\b/, /\bsessionStorage\b/,
          /\bwhile\s*\(/, /\bfor\s*\(/, /\bsetTimeout\b/, /\bsetInterval\b/
        ];
        for (const pattern of dangerousPatterns) {
          if (pattern.test(effect.code)) {
            errors.push(`Effect ${i + 1}: Custom code contains forbidden pattern`);
            break;
          }
        }
        if (effect.code.length > 500) {
          errors.push(`Effect ${i + 1}: Custom code exceeds 500 character limit`);
        }
      }
    }
  }
  
  if (totalDamage > 8) {
    errors.push("Total damage cannot exceed 8 per card");
  }
  
  if (totalHeal > 6) {
    errors.push("Total healing cannot exceed 6 per card");
  }
  
  return { valid: errors.length === 0, errors };
}
