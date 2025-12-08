import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';

const CARD_EFFECT_COLOR = "#FF6B35";
const TARGET_COLOR = "#4ECDC4";
const CONDITION_COLOR = "#A855F7";
const VALUE_COLOR = "#60A5FA";

export function initializeBlocklyBlocks() {
  Blockly.Blocks['card_effect'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Card Effect");
      this.appendStatementInput("EFFECTS")
        .setCheck("effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Define your card's effects");
    }
  };

  Blockly.Blocks['damage_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Deal")
        .appendField(new Blockly.FieldNumber(1, 1, 5, 1), "AMOUNT")
        .appendField("damage to")
        .appendField(new Blockly.FieldDropdown([
          ["opponent", "opponent"],
          ["all enemies", "all"],
          ["random enemy", "random"]
        ]), "TARGET");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Deal damage to reduce target's beans");
    }
  };

  Blockly.Blocks['heal_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Heal")
        .appendField(new Blockly.FieldNumber(1, 1, 5, 1), "AMOUNT")
        .appendField("beans to")
        .appendField(new Blockly.FieldDropdown([
          ["myself", "self"],
          ["opponent", "opponent"],
          ["random player", "random"]
        ]), "TARGET");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Restore beans to a target");
    }
  };

  Blockly.Blocks['steal_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Steal")
        .appendField(new Blockly.FieldNumber(1, 1, 3, 1), "AMOUNT")
        .appendField("beans from")
        .appendField(new Blockly.FieldDropdown([
          ["opponent", "opponent"],
          ["random enemy", "random"]
        ]), "TARGET");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Steal beans from an enemy");
    }
  };

  Blockly.Blocks['draw_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Draw")
        .appendField(new Blockly.FieldNumber(1, 1, 3, 1), "AMOUNT")
        .appendField("cards");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Draw cards from the deck");
    }
  };

  Blockly.Blocks['pot_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ["Add", "addToPot"],
          ["Take", "takeFromPot"]
        ]), "ACTION")
        .appendField(new Blockly.FieldNumber(1, 1, 5, 1), "AMOUNT")
        .appendField("beans")
        .appendField(new Blockly.FieldDropdown([
          ["to pot", "to"],
          ["from pot", "from"]
        ]), "DIRECTION");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Interact with the center pot");
    }
  };

  Blockly.Blocks['can_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ["Add", "addToCan"],
          ["Take", "takeFromCan"]
        ]), "ACTION")
        .appendField(new Blockly.FieldNumber(1, 1, 5, 1), "AMOUNT")
        .appendField("beans")
        .appendField(new Blockly.FieldDropdown([
          ["to can", "to"],
          ["from can", "from"]
        ]), "DIRECTION");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Interact with the supply can");
    }
  };

  Blockly.Blocks['discard_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Force")
        .appendField(new Blockly.FieldDropdown([
          ["opponent", "opponent"],
          ["random enemy", "random"]
        ]), "TARGET")
        .appendField("to discard")
        .appendField(new Blockly.FieldNumber(1, 1, 3, 1), "AMOUNT")
        .appendField("cards");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Force target to discard cards");
    }
  };

  Blockly.Blocks['skip_turn_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Skip")
        .appendField(new Blockly.FieldDropdown([
          ["opponent's", "opponent"],
          ["random enemy's", "random"]
        ]), "TARGET")
        .appendField("next turn");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Target loses their next turn");
    }
  };

  Blockly.Blocks['extra_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Gain")
        .appendField(new Blockly.FieldNumber(1, 1, 2, 1), "AMOUNT")
        .appendField("extra action points");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CARD_EFFECT_COLOR);
      this.setTooltip("Gain extra actions this turn");
    }
  };

  Blockly.Blocks['if_ghost_condition'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("If target is Ghost");
      this.appendStatementInput("DO")
        .setCheck("effect");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CONDITION_COLOR);
      this.setTooltip("Only execute if target is in Ghost Mode");
    }
  };

  Blockly.Blocks['if_beans_condition'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("If target beans")
        .appendField(new Blockly.FieldDropdown([
          ["below", "if_beans_below"],
          ["above", "if_beans_above"]
        ]), "COMPARE")
        .appendField(new Blockly.FieldNumber(5, 1, 15, 1), "VALUE");
      this.appendStatementInput("DO")
        .setCheck("effect");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CONDITION_COLOR);
      this.setTooltip("Only execute if beans meet condition");
    }
  };

  Blockly.Blocks['random_chance_condition'] = {
    init: function() {
      this.appendDummyInput()
        .appendField(new Blockly.FieldNumber(50, 1, 100, 1), "CHANCE")
        .appendField("% chance to");
      this.appendStatementInput("DO")
        .setCheck("effect");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour(CONDITION_COLOR);
      this.setTooltip("Execute with random probability");
    }
  };

  Blockly.Blocks['custom_code_action'] = {
    init: function() {
      this.appendDummyInput()
        .appendField("Custom Code:");
      this.appendDummyInput()
        .appendField(new Blockly.FieldTextInput('damage(target, 2)'), "CODE");
      this.appendDummyInput()
        .appendField("(use: damage, heal, steal, draw)");
      this.setPreviousStatement(true, "effect");
      this.setNextStatement(true, "effect");
      this.setColour("#9333EA");
      this.setTooltip("Write custom TypeScript code for advanced effects. Code is sandboxed and validated.");
    }
  };

  javascriptGenerator.forBlock['card_effect'] = function(block: any) {
    const effects = javascriptGenerator.statementToCode(block, 'EFFECTS');
    return `[${effects}]`;
  };

  javascriptGenerator.forBlock['damage_action'] = function(block: any) {
    const amount = block.getFieldValue('AMOUNT');
    const target = block.getFieldValue('TARGET');
    return `{"action":"damage","amount":${amount},"target":"${target}"},`;
  };

  javascriptGenerator.forBlock['heal_action'] = function(block: any) {
    const amount = block.getFieldValue('AMOUNT');
    const target = block.getFieldValue('TARGET');
    return `{"action":"heal","amount":${amount},"target":"${target}"},`;
  };

  javascriptGenerator.forBlock['steal_action'] = function(block: any) {
    const amount = block.getFieldValue('AMOUNT');
    const target = block.getFieldValue('TARGET');
    return `{"action":"steal","amount":${amount},"target":"${target}"},`;
  };

  javascriptGenerator.forBlock['draw_action'] = function(block: any) {
    const amount = block.getFieldValue('AMOUNT');
    return `{"action":"draw","amount":${amount}},`;
  };

  javascriptGenerator.forBlock['pot_action'] = function(block: any) {
    const action = block.getFieldValue('ACTION');
    const amount = block.getFieldValue('AMOUNT');
    return `{"action":"${action}","amount":${amount},"target":"self"},`;
  };

  javascriptGenerator.forBlock['can_action'] = function(block: any) {
    const action = block.getFieldValue('ACTION');
    const amount = block.getFieldValue('AMOUNT');
    return `{"action":"${action}","amount":${amount},"target":"self"},`;
  };

  javascriptGenerator.forBlock['discard_action'] = function(block: any) {
    const target = block.getFieldValue('TARGET');
    const amount = block.getFieldValue('AMOUNT');
    return `{"action":"discardCards","amount":${amount},"target":"${target}"},`;
  };

  javascriptGenerator.forBlock['skip_turn_action'] = function(block: any) {
    const target = block.getFieldValue('TARGET');
    return `{"action":"skipTurn","target":"${target}"},`;
  };

  javascriptGenerator.forBlock['extra_action'] = function(block: any) {
    const amount = block.getFieldValue('AMOUNT');
    return `{"action":"extraAction","amount":${amount}},`;
  };

  javascriptGenerator.forBlock['if_ghost_condition'] = function(block: any) {
    const innerEffects = javascriptGenerator.statementToCode(block, 'DO');
    const parsed = innerEffects.split(',').filter(Boolean).map((s: string) => {
      try {
        const obj = JSON.parse(s);
        obj.condition = { type: "if_ghost" };
        return JSON.stringify(obj);
      } catch { return s; }
    });
    return parsed.join(',') + ',';
  };

  javascriptGenerator.forBlock['if_beans_condition'] = function(block: any) {
    const compare = block.getFieldValue('COMPARE');
    const value = block.getFieldValue('VALUE');
    const innerEffects = javascriptGenerator.statementToCode(block, 'DO');
    const parsed = innerEffects.split(',').filter(Boolean).map((s: string) => {
      try {
        const obj = JSON.parse(s);
        obj.condition = { type: compare, value };
        return JSON.stringify(obj);
      } catch { return s; }
    });
    return parsed.join(',') + ',';
  };

  javascriptGenerator.forBlock['random_chance_condition'] = function(block: any) {
    const chance = block.getFieldValue('CHANCE');
    const innerEffects = javascriptGenerator.statementToCode(block, 'DO');
    const parsed = innerEffects.split(',').filter(Boolean).map((s: string) => {
      try {
        const obj = JSON.parse(s);
        obj.condition = { type: "random_chance", value: chance };
        return JSON.stringify(obj);
      } catch { return s; }
    });
    return parsed.join(',') + ',';
  };

  javascriptGenerator.forBlock['custom_code_action'] = function(block: any) {
    const code = block.getFieldValue('CODE');
    const escapedCode = code.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
    return `{"action":"customCode","code":"${escapedCode}"},`;
  };
}

export const CARD_CREATOR_TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: 'Damage & Attack',
      colour: '#FF6B35',
      contents: [
        { kind: 'block', type: 'damage_action' },
        { kind: 'block', type: 'discard_action' },
        { kind: 'block', type: 'skip_turn_action' },
      ]
    },
    {
      kind: 'category',
      name: 'Healing & Defense',
      colour: '#4ECDC4',
      contents: [
        { kind: 'block', type: 'heal_action' },
        { kind: 'block', type: 'draw_action' },
        { kind: 'block', type: 'extra_action' },
      ]
    },
    {
      kind: 'category',
      name: 'Steal & Resources',
      colour: '#F7DC6F',
      contents: [
        { kind: 'block', type: 'steal_action' },
        { kind: 'block', type: 'pot_action' },
        { kind: 'block', type: 'can_action' },
      ]
    },
    {
      kind: 'category',
      name: 'Conditions',
      colour: '#A855F7',
      contents: [
        { kind: 'block', type: 'if_ghost_condition' },
        { kind: 'block', type: 'if_beans_condition' },
        { kind: 'block', type: 'random_chance_condition' },
      ]
    },
    {
      kind: 'category',
      name: 'Advanced',
      colour: '#9333EA',
      contents: [
        { kind: 'block', type: 'custom_code_action' },
      ]
    }
  ]
};
