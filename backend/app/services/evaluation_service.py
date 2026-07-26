import json
import logging
from typing import Dict, Any, List
from app.services.ai_service import ai_service
from app.models.question import Question

logger = logging.getLogger("app")

class EvaluationService:
    @staticmethod
    def evaluate_mcq(question: Question, student_answer: str) -> Dict[str, Any]:
        """Auto-evaluates multiple choice questions locally."""
        is_correct = student_answer.strip() == question.correct_answer.strip()
        marks = question.marks if is_correct else -abs(question.negative_marks)
        return {
            "marks_obtained": max(0.0, float(marks)),
            "is_correct": is_correct,
            "feedback": "Correct answer!" if is_correct else f"Incorrect. The correct answer was choice {question.correct_answer}."
        }

    @staticmethod
    def evaluate_with_ai(
        question_text: str,
        question_type: str,
        correct_answer: str,
        student_answer: str,
        max_marks: float
    ) -> Dict[str, Any]:
        """Evaluates Theory or Coding questions using Groq LLM."""
        if not ai_service.groq_client:
            # Fallback if Groq client is not available (e.g. key missing in dev)
            return {
                "marks_obtained": 0.0,
                "is_correct": False,
                "feedback": "AI Evaluation failed. Groq API is not configured."
            }

        prompt = f"""
        You are an academic examiner. Evaluate the student's answer for the following {question_type} question.
        
        Question: {question_text}
        Ideal Solution / Rubric: {correct_answer}
        Student's Response: {student_answer}
        Maximum Marks: {max_marks}

        Analyze the answer for completeness, conceptual accuracy, and syntax/logic (if it is a coding question).
        Provide feedback pointing out mistakes and areas of improvement.

        Your response MUST be a valid JSON object matching this schema:
        {{
            "marks_obtained": 4.5, // float value between 0 and {max_marks}
            "is_correct": true/false, // boolean, true if the response gets >= 50% marks
            "feedback": "Explain clearly what they did right, what was wrong, and what key terms or structures they missed."
        }}
        """

        try:
            response = ai_service.groq_client.chat.completions.create(
                messages=[
                    {"role": "system", "content": "You are a professional academic grader. You return ONLY valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                model="llama3-70b-8192",
                temperature=0.2,
                response_format={"type": "json_object"}
            )
            raw_content = response.choices[0].message.content
            data = json.loads(raw_content)
            
            # Ensure marks are bounded correctly
            obtained = float(data.get("marks_obtained", 0.0))
            obtained = max(0.0, min(max_marks, obtained))
            
            return {
                "marks_obtained": obtained,
                "is_correct": bool(data.get("is_correct", obtained >= (max_marks / 2))),
                "feedback": data.get("feedback", "No feedback provided.")
            }
        except Exception as e:
            logger.error(f"AI evaluation failed: {e}")
            return {
                "marks_obtained": 0.0,
                "is_correct": False,
                "feedback": f"AI Evaluation encountered an error: {str(e)}"
            }

    def evaluate_response(self, question: Question, student_answer: str) -> Dict[str, Any]:
        """Routes response to local MCQ grader or AI grader depending on question type."""
        if question.type.upper() == "MCQ":
            return self.evaluate_mcq(question, student_answer)
        else:
            return self.evaluate_with_ai(
                question_text=question.question_text,
                question_type=question.type,
                correct_answer=question.correct_answer,
                student_answer=student_answer,
                max_marks=question.marks
            )

evaluation_service = EvaluationService()
