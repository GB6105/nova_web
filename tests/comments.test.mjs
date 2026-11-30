import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyReplyMention,
  COMMENT_COUNT_MAX,
  canReadComments,
  canSubmitText,
  commentErrorMessage,
  COMMENT_GONE_MESSAGE,
  COMMENT_MAX,
  endExtras,
  feedbackErrorMessage,
  commentListQuery,
  parseCommentCount,
  parseSort,
  ratingErrorMessage,
  replyPrefix,
  shouldShowRatingAverage,
} from "../src/lib/comments.ts";

test("정렬 파라미터", () => {
  assert.equal(parseSort("latest"), "latest");
  assert.equal(parseSort("likes"), "likes");
  assert.equal(parseSort("x"), "likes");
  assert.equal(parseSort(undefined), "likes");
  assert.equal(parseSort(["latest", "likes"]), "latest");
});

test("더 보기: ?count=는 20 단위 양의 정수만, 기본값은 쿼리에서 뺀다", () => {
  assert.equal(parseCommentCount(undefined), 20);
  assert.equal(parseCommentCount("40"), 40);
  assert.equal(parseCommentCount("45"), 60);
  assert.equal(parseCommentCount("-1"), 20);
  assert.equal(parseCommentCount("abc"), 20);
  assert.equal(parseCommentCount("0"), 20);
  assert.equal(commentListQuery("likes", 20), "");
  assert.equal(commentListQuery("latest", 20), "?sort=latest");
  assert.equal(commentListQuery("likes", 40), "?count=40");
  assert.equal(commentListQuery("latest", 60), "?sort=latest&count=60");
});

test("@닉네임 접두와 입력 검증", () => {
  assert.equal(replyPrefix("고래"), "@고래 ");
  assert.equal(replyPrefix(null), "");
  assert.equal(canSubmitText("  ", 10), false);
  assert.equal(canSubmitText("안녕", 10), true);
  assert.equal(canSubmitText("가".repeat(COMMENT_MAX + 1), COMMENT_MAX), false);
  assert.equal(canSubmitText("가".repeat(COMMENT_MAX), COMMENT_MAX), true);
});

test("평균은 값이 있을 때만(10개 이상이면 뷰가 값을 준다)", () => {
  assert.equal(shouldShowRatingAverage(null), false);
  assert.equal(shouldShowRatingAverage(undefined), false);
  assert.equal(shouldShowRatingAverage(4.25), true);
});

test("오류 문구", () => {
  assert.match(commentErrorMessage("banned word"), /단어/);
  assert.match(commentErrorMessage("replies are one level only; reply to ..."), /@닉네임/);
  assert.match(commentErrorMessage("x", "23514"), /1000자/);
  assert.match(commentErrorMessage("new row violates row-level security policy", "42501"), /회원/);
  assert.match(commentErrorMessage("boom"), /다시 시도/);
  assert.equal(COMMENT_GONE_MESSAGE, "이 댓글은 지금 수정할 수 없어요.");
  assert.match(feedbackErrorMessage("feedback is closed for this episode"), /마감/);
  assert.match(feedbackErrorMessage("too fast"), /10초/);
  assert.match(ratingErrorMessage("duplicate key value", "23505"), /바꿀 수 없어요/);
});

test("회차 끝 구성과 댓글 읽기 권한", () => {
  assert.deepEqual(endExtras({ isMember: true, isLatest: false }), { rating: true, feedback: false, commentsPreview: true, commentsWritable: true });
  assert.equal(endExtras({ isMember: true, isLatest: true }).feedback, true);
  assert.deepEqual(endExtras({ isMember: false, isLatest: true }), { rating: false, feedback: false, commentsPreview: true, commentsWritable: false });
  assert.equal(canReadComments({ isMember: false, isPrologue: false }), false);
  assert.equal(canReadComments({ isMember: false, isPrologue: true }), true);
  assert.equal(canReadComments({ isMember: true, isPrologue: false }), true);
});

test("답글 멘션: 초안은 지우지 않는다", () => {
  assert.equal(applyReplyMention("", "고래"), "@고래 ");
  assert.equal(applyReplyMention("쓰던 글", "고래"), "@고래 쓰던 글"); // 초안 앞에 붙인다
  assert.equal(applyReplyMention("@하늘 쓰던 글", "고래"), "@고래 쓰던 글"); // 맨 앞 멘션만 바꾼다
  assert.equal(applyReplyMention("@고래 쓰던 글", "고래"), "@고래 쓰던 글"); // 같은 멘션은 그대로
  assert.equal(applyReplyMention("쓰던 글", null), "쓰던 글"); // 원댓글에 답할 때는 초안 그대로
  assert.equal(applyReplyMention("", null), "");
  assert.equal(applyReplyMention("@고래", "하늘"), "@하늘 @고래"); // 공백 없는 '@고래'는 멘션으로 보지 않는다
});

test("더 보기 상한은 PostgREST max_rows(1000)보다 작다", () => {
  assert.ok(COMMENT_COUNT_MAX < 1000);
  assert.equal(parseCommentCount("5000"), COMMENT_COUNT_MAX);
  assert.equal(parseCommentCount("980"), 980);
});
