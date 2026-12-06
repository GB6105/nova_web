import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publishTime, kstInput, csvCell, pageNumber, uuid, isCoverPath } from '../src/lib/admin-input.ts';
test('공개 시각은 서버·브라우저 지역에 관계없이 한국 시간이며 빈 값은 초안이다', () => {
  assert.equal(publishTime('2026-12-02T00:15'), '2026-12-01T15:15:00.000Z');
  assert.equal(kstInput('2026-12-01T15:15:00Z'), '2026-12-02T00:15');
  assert.equal(publishTime(''), null);
  for (const value of ['2026-02-30T12:00', '2026-13-02T00:00', '2026-12-02T25:00', '2026-12-02T00:00Z', '<script>']) assert.throws(() => publishTime(value));
});
test('CSV는 쉼표·따옴표·여러 줄을 보존하고 수식 실행을 막는다', () => {
  assert.equal(csvCell('a,"b"\nc'), '"a,""b""\nc"');
  for (const value of ['=HYPERLINK("x")', ' +SUM(1)', '\t@SUM(A1)', '-1+2', '\nhello']) assert.ok(csvCell(value).startsWith('"\''));
  assert.equal(csvCell(null), '""');
  assert.equal(csvCell('한글'), '"한글"');
});
test('페이지·식별자 입력을 제한한다', () => {
  for (const value of ['0','-1','1.5','Infinity','999999',['2'],undefined]) assert.equal(pageNumber(value),1);
  assert.equal(pageNumber('12'),12);
  assert.throws(() => uuid('123'));
});

test("표지 경로는 업로드가 만드는 형식만 허용한다", () => {
  const id = "0b0a0d3e-1111-4222-8333-444455556666";
  for (const ext of ["png", "jpg", "webp"]) assert.equal(isCoverPath(`uploads/${id}.${ext}`), true);
  for (const bad of ["", `${id}.png`, `other/${id}.png`, `uploads/../${id}.png`, `uploads/${id}.jpeg`, `uploads/${id}.gif`, "uploads/short.png", `uploads/${id}.png/x`, `/uploads/${id}.png`])
    assert.equal(isCoverPath(bad), false, bad);
});
