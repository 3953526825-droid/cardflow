'use strict';
/* 遮挡卡 / 音频卡的字段 HTML：Node（src/media.js 写进 Anki / .apkg）与安卓壳离线页共用同一份，
   免得「手机上看到的遮挡框」和「电脑导入后的遮挡框」长得不一样。
   媒体文件名由调用方给出（Node 用内容哈希，浏览器侧用自己的哈希），这里只管排版。 */
(function (root) {
function escapeHtml(text) {
  return String(text || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

/** 一张遮挡卡 / 音频卡 → { front, back } 两段 HTML。
 *  遮挡卡与 Image Occlusion 插件同一口径：正面是「题干 + 带多个遮挡框的图」，背面是「同一题干 + 同一张图」，
 *  用 Back 字段里的 <style> 把正面那份（.cf-front）和分隔线藏掉，翻面原地同时揭开、不再出现第二张图。
 *  无论用户模板的 afmt 是 {{Back}}、{{Front}}<hr>{{Back}} 还是 {{FrontSide}}<hr>{{Back}}，都只会看到一张图。
 *  遮挡卡不放按钮、不放文字答案、不放来源；任何模板下 Back 自带完整内容。预览（public/app.js）与此同一口径。 */
function mediaNote(card, filename) {
  let front = escapeHtml(card.front || '请回忆图中遮挡部分');
  let back = '';
  if (card.type === 'audio') {
    back = escapeHtml(card.back || '');
    front += '[sound:' + filename + ']';
  } else {
    const prompt = escapeHtml(card.front || '请回忆图中遮挡部分');
    const img = '<img src="' + filename + '" style="display:block;max-width:100%;width:100%">';
    const frameOpen = '<div style="position:relative;display:inline-block;max-width:100%">';
    const masks = card.masks.map(m=>'<span class="cf-mask" style="position:absolute;background:#3782c8;border:2px solid white;left:'+m.x*100+'%;top:'+m.y*100+'%;width:'+m.w*100+'%;height:'+m.h*100+'%"></span>').join('');
    front = '<div class="cf-front">' + prompt + frameOpen + img + masks + '</div></div>';
    back = '<style>.cf-front{display:none!important}hr#answer{display:none!important}</style>'
      + '<div class="cf-back">' + prompt + frameOpen + img + '</div></div>';
  }
  if (card.note) back += '<p>' + escapeHtml(card.note) + '</p>';
  if (card.type !== 'occlusion' && (card.source || card.sourceCandidates)) back += '<small>来源：' + escapeHtml(JSON.stringify(card.source || card.sourceCandidates)) + '</small>';
  return { front, back };
}

const api = { mediaNote, escapeHtml };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.CardFlowShared = Object.assign(root.CardFlowShared || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
