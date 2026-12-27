// PROTOTYPE - NOT FOR PRODUCTION
// Chọn khung hình cho một đoạn hoạt hình. Không đụng DOM nên thử được bằng test.

/** Khung của đòn đánh: các khung trước `hit` lấp lúc lấy đà, `hit` hiện đúng lúc chạm, phần còn lại lấp lúc thu đòn. */
export function strikeFrame({ count, hit = 0 }, t, contact, total, landed) {
  if (!landed) return Math.max(0, Math.min(hit - 1, Math.floor((t / contact) * hit)));
  const rest = count - hit;
  const k = total > contact ? (t - contact) / (total - contact) : 1;
  return Math.min(count - 1, hit + Math.max(0, Math.floor(k * rest + 1e-6)));
}

/** Khung chạy theo số bước đã đi: hai bước là hết một vòng. */
export const runFrame = ({ count }, steps) => Math.floor((steps / 2) * count + 1e-6) % count;

/** Đứng thở: đi tới rồi đi lui. */
export function idleFrame({ count }, time, frameTime) {
  if (count < 2) return 0;
  const i = Math.floor(time / frameTime) % (2 * count - 2);
  return i < count ? i : 2 * count - 2 - i;
}
