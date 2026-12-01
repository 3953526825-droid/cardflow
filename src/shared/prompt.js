'use strict';
/* 制卡提示词拼装：模板在 prompts/<学科>.md，这里只负责填变量。
   纯函数，Node（src/server.js）与安卓壳离线页共用；函数体从 src/server.js 逐字搬来。 */
(function (root) {
const shared = (typeof module !== 'undefined' && module.exports) ? require('./render') : root.CardFlowShared;
const { renderTemplate } = shared;
function buildPrompt(subject, options = {}) {
  const { cardCount, cardMode } = subject;
  const min = Number(options.minCards) || cardCount.min;
  const max = Number(options.maxCards) || cardCount.max;
  const modeOption = cardMode.options.find(option => option.value === options[cardMode.field]) || cardMode.options[0];
  const extra = String(options.extraRules || '').trim() || '无';
  const vars = { min, max, extra, [cardMode.promptVar]: modeOption.prompt };
  return renderTemplate(subject.prompts.generate, vars);
}

const api = { buildPrompt };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.CardFlowShared = Object.assign(root.CardFlowShared || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
