import test from "node:test";
import assert from "node:assert/strict";
import { GIRL_CHATS } from "../data/girlChats";
import {
  GHOSTED_NODE_ID,
  canRetryGhostedChat,
  computeChatReward,
  getEffectiveNodeChoices,
  isSlipNode,
  stripGiveawayFormatting
} from "./whatsappChatLogic";

test("stripGiveawayFormatting removes leading giveaway emojis and outer quotes", () => {
  assert.equal(
    stripGiveawayFormatting("🔥 'Te saco la toalla de entrada y no salimos de la cama.'"),
    "Te saco la toalla de entrada y no salimos de la cama."
  );
  assert.equal(
    stripGiveawayFormatting("🥔 'Nos quedamos comiendo papitas fritas.'"),
    "Nos quedamos comiendo papitas fritas."
  );
});

test("every flirty and VIP girl chat has at least one trap option on every interactive node", () => {
  const flirtyGirls = GIRL_CHATS.filter((g) => g.id !== "girl_dany_trip");
  assert.ok(flirtyGirls.length >= 15);

  for (const girl of flirtyGirls) {
    for (const [nodeId, node] of Object.entries(girl.nodes)) {
      if (!node.choices || node.choices.length === 0) continue;
      const effective = getEffectiveNodeChoices(girl, nodeId, 0);
      assert.ok(
        effective.length >= 2,
        `${girl.id}.${nodeId} should have at least 2 choices`
      );
      assert.ok(
        effective.some((c) => c.isTrap),
        `${girl.id}.${nodeId} must contain at least one trap choice`
      );
      assert.ok(
        effective.some((c) => !c.isTrap),
        `${girl.id}.${nodeId} must contain at least one good choice`
      );
    }
  }
});

test("blindly mashing the top button (slot 0) cannot farm full rewards across girl chats", () => {
  const flirtyGirls = GIRL_CHATS.filter((g) => g.id !== "girl_dany_trip");
  let blindFullWins = 0;

  for (const girl of flirtyGirls) {
    let currNodeId = "start";
    let mistakes = 0;
    let ghosted = false;
    let steps = 0;

    while (steps < 6) {
      steps++;
      const choices = getEffectiveNodeChoices(girl, currNodeId, 0);
      if (choices.length === 0) break;
      const picked = choices[0]; // Mindless top-button tap!
      if (picked.nextNode === GHOSTED_NODE_ID) {
        ghosted = true;
        break;
      }
      if (isSlipNode(picked.nextNode)) {
        mistakes++;
      }
      currNodeId = picked.nextNode;
    }

    const endNode = girl.nodes[currNodeId];
    const payout = computeChatReward(endNode?.rewardOrtizas || 0, mistakes, ghosted);
    const fullPossible = Math.max(
      ...Object.values(girl.nodes).map((n) => n.rewardOrtizas || 0)
    );
    if (!ghosted && mistakes === 0 && payout >= fullPossible && fullPossible > 0) {
      blindFullWins++;
    }
  }

  assert.equal(
    blindFullWins,
    0,
    "Blindly tapping the first button should never score a clean full jackpot"
  );
});

test("computeChatReward scales payout on slip and zeroes on ghosted", () => {
  assert.equal(computeChatReward(20, 0, false), 20);
  assert.equal(computeChatReward(20, 1, false), 12);
  assert.equal(computeChatReward(20, 0, true), 0);
  assert.equal(computeChatReward(5, 1, false), 4);
});

test("canRetryGhostedChat enforces cooldown until next phase or next day", () => {
  assert.equal(canRetryGhostedChat(2, "mañana", 2, "mañana"), false);
  assert.equal(canRetryGhostedChat(2, "mañana", 2, "tarde"), true);
  assert.equal(canRetryGhostedChat(2, "noche", 3, "mañana"), true);
});
