# PHASE 1 — Quiz Loop

## Goal
A user in mock-auth development mode can complete a full 10-question BCS quiz and receive a server-calculated result.

## Tasks
- Create at least 20 human-verified BCS MCQs with four options, correct option index, explanation and source note.
- Seed them into PostgreSQL.
- Implement POST `/api/quiz/start`; create attempt; return only question ID, prompt and options.
- Build one-question-at-a-time UI and 15-second countdown display.
- Implement POST `/api/quiz/[id]/submit`.
- Server validates session, ownership, attempt status, question membership, answer shape and deadline.
- Server scores using stored answer key and persists the result.
- Result page reveals correct answers and explanations only after submission.

## Acceptance tests
- A client cannot submit a score.
- Quiz-start response contains no correctOptionIndex.
- A user cannot submit another user's attempt.
- Invalid question IDs/answer values are rejected.
- Late and duplicate submissions are handled safely.
- Result matches the persisted attempt.
