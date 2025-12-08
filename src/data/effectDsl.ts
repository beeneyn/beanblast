export interface EffectAction {
  action: "damage" | "heal" | "steal" | "draw" | "addToPot" | "addToCan" | "takeFromPot" | "takeFromCan" | "discardCards" | "skipTurn" | "extraAction";
  target?: "self" | "opponent" | "all" | "random";
  amount?: number;
  condition?: {
    type: "if_ghost" | "if_beans_below" | "if_beans_above" | "random_chance";
    value?: number;
  };
}

export const EFFECT_ACTIONS = {
  damage: {
    label: "Deal Damage",
    description: "Deal damage to a target, reducing their beans",
    params: ["target", "amount"],
    targets: ["opponent", "all", "random"],
  },
  heal: {
    label: "Heal",
    description: "Restore beans to a target",
    params: ["target", "amount"],
    targets: ["self", "opponent", "random"],
  },
  steal: {
    label: "Steal Beans",
    description: "Steal beans from a target",
    params: ["target", "amount"],
    targets: ["opponent", "random"],
  },
  draw: {
    label: "Draw Cards",
    description: "Draw cards from the deck",
    params: ["amount"],
    targets: [],
  },
  addToPot: {
    label: "Add to Pot",
    description: "Add beans to the center pot",
    params: ["amount"],
    targets: [],
  },
  addToCan: {
    label: "Add to Can",
    description: "Add beans to the supply can",
    params: ["amount"],
    targets: [],
  },
  takeFromPot: {
    label: "Take from Pot",
    description: "Take beans from the center pot",
    params: ["target", "amount"],
    targets: ["self"],
  },
  takeFromCan: {
    label: "Take from Can",
    description: "Take beans from the supply can",
    params: ["target", "amount"],
    targets: ["self"],
  },
  discardCards: {
    label: "Discard Cards",
    description: "Force target to discard cards",
    params: ["target", "amount"],
    targets: ["self", "opponent", "random"],
  },
  skipTurn: {
    label: "Skip Turn",
    description: "Target loses their next turn",
    params: ["target"],
    targets: ["opponent", "random"],
  },
  extraAction: {
    label: "Extra Action",
    description: "Gain extra action points this turn",
    params: ["amount"],
    targets: [],
  },
} as const;

export const CONDITION_TYPES = {
  if_ghost: {
    label: "If Ghost",
    description: "Only execute if target is in Ghost Mode",
    needsValue: false,
  },
  if_beans_below: {
    label: "If Beans Below",
    description: "Only execute if target beans are below threshold",
    needsValue: true,
  },
  if_beans_above: {
    label: "If Beans Above",
    description: "Only execute if target beans are above threshold",
    needsValue: true,
  },
  random_chance: {
    label: "Random Chance",
    description: "Execute with X% probability",
    needsValue: true,
  },
} as const;

type ActionKey = keyof typeof EFFECT_ACTIONS;
type ConditionKey = keyof typeof CONDITION_TYPES;

export function validateEffectDsl(effects: EffectAction[]): { valid: boolean; errors: string[] } {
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
    const actionKey = effect.action as ActionKey;
    const actionDef = EFFECT_ACTIONS[actionKey];
    
    if (!actionDef) {
      errors.push(`Effect ${i + 1}: Unknown action "${effect.action}"`);
      continue;
    }
    
    if (actionDef.params.includes("amount")) {
      if (typeof effect.amount !== "number" || effect.amount < 1 || effect.amount > 5) {
        errors.push(`Effect ${i + 1}: Amount must be between 1 and 5`);
      }
    }
    
    if (actionDef.params.includes("target") && actionDef.targets.length > 0) {
      if (!effect.target || !(actionDef.targets as readonly string[]).includes(effect.target)) {
        errors.push(`Effect ${i + 1}: Invalid target "${effect.target}" for ${effect.action}`);
      }
    }
    
    if (effect.action === "damage") {
      totalDamage += effect.amount || 0;
    }
    if (effect.action === "heal") {
      totalHeal += effect.amount || 0;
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

export function generateEffectDescription(effects: EffectAction[]): string {
  return effects.map(effect => {
    const actionKey = effect.action as ActionKey;
    const actionDef = EFFECT_ACTIONS[actionKey];
    if (!actionDef) return "";
    
    let desc = actionDef.label;
    if (effect.amount) desc += ` ${effect.amount}`;
    if (effect.target && effect.target !== "self") desc += ` to ${effect.target}`;
    
    if (effect.condition) {
      const condKey = effect.condition.type as ConditionKey;
      const condDef = CONDITION_TYPES[condKey];
      if (condDef) {
        desc = `${condDef.label}${effect.condition.value ? ` (${effect.condition.value})` : ""}: ${desc}`;
      }
    }
    
    return desc;
  }).filter(Boolean).join(". ");
}
