const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const number = value => value.toLocaleString('ja-JP', { maximumFractionDigits: 3 });
function updated(value) {
  if (!value) return '未登録';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '未確認' : new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
}
export function inventoryMarkup(inventory) {
  const items = inventory?.items || [];
  const groups = [['freezer', '冷凍庫'], ['fridge', '冷蔵庫'], ['seasonings', '調味料'], ['other', '保管場所未指定']];
  const labels = { available: '在庫あり', empty: '使い切り', needs_confirmation: '要確認' };
  const quantity = item => item.quantity === null ? '残量未確定' : item.quantity < 0 ? `不足 ${number(-item.quantity)} ${esc(item.unit)}` : `${number(item.quantity)} ${esc(item.unit)}`;
  return `<section class="panel inventory-panel" aria-labelledby="inventory-title"><div class="panel-head"><div><h2 id="inventory-title">冷蔵庫の在庫</h2><p>ごはんに使った分を引き、買い足した分を追加しておるぞ。</p></div><span class="soft-badge">最終更新：${esc(updated(inventory?.updated_at))}</span></div>${items.length ? `<div class="inventory-summary"><span>在庫あり <b>${items.filter(i => i.status === 'available').length}</b>種類</span><span>使い切り <b>${items.filter(i => i.status === 'empty').length}</b>種類</span><span>要確認 <b>${items.filter(i => i.status === 'needs_confirmation').length}</b>種類</span></div>${groups.map(([location, label]) => { const group = items.filter(item => (item.location || 'other') === location); return group.length ? `<section class="inventory-group"><h3>${label}</h3><div class="table-scroll"><table class="inventory-table"><thead><tr><th scope="col">食材</th><th scope="col">残量</th><th scope="col">状態</th><th scope="col">更新</th></tr></thead><tbody>${group.map(item => `<tr><th scope="row">${esc(item.name)}</th><td class="inventory-quantity">${quantity(item)}</td><td><span class="inventory-status ${item.status === 'needs_confirmation' ? 'inventory-check' : ''}">${labels[item.status] || '要確認'}</span></td><td>${esc(updated(item.updated_at))}</td></tr>`).join('')}</tbody></table></div></section>` : ''; }).join('')}<p class="inventory-note">残量が未確定の食材や不足がある食材は「要確認」にしておるぞ。分かる数量をチャットで教えてたもれ。</p>` : `<div class="empty-state inventory-empty"><h3>在庫はまだ未登録じゃ。</h3><p>冷蔵庫にある食材と量を、このチャットで教えてたもれ。<br>最初の一覧を受け取ったら、ここに並べるぞ。</p><div class="inventory-example">例：鶏むね肉600g、卵6個、もやし2袋</div><p>買い足しは「追加：卵10個」のように伝えてくれればよいのじゃ。</p></div>`}<div class="table-foot"><span>在庫の入力・買い足し・訂正はCodexの「ダイエット計画」チャットから。</span><span>在庫の更新を保存・公開した後に反映するぞ。</span></div></section>`;
}
