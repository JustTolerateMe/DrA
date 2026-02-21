import { Question, QuestionType, CognitiveLevel } from '../types';

export const validateQuestionJSON = (data: any): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!data.questions || !Array.isArray(data.questions)) {
        return { valid: false, errors: ['Root object must have a "questions" array.'] };
    }

    const ids = new Set<string>();

    data.questions.forEach((q: any, index: number) => {
        const qLabel = q.question_id || `Question at index ${index}`;

        // question_id
        if (!q.question_id || typeof q.question_id !== 'string') {
            errors.push(`${qLabel}: question_id is required and must be a string.`);
        } else if (ids.has(q.question_id)) {
            errors.push(`${qLabel}: question_id must be unique.`);
        } else {
            ids.add(q.question_id);
        }

        // subject
        if (!q.subject || typeof q.subject !== 'string') {
            errors.push(`${qLabel}: subject is required.`);
        }

        // subtopic
        if (!q.subtopic || typeof q.subtopic !== 'string') {
            errors.push(`${qLabel}: subtopic is required.`);
        }

        // cognitive_level
        const validLevels: CognitiveLevel[] = ['Recall', 'Conceptual', 'Application', 'Clinical'];
        if (!validLevels.includes(q.cognitive_level)) {
            errors.push(`${qLabel}: cognitive_level must be one of: ${validLevels.join(', ')}.`);
        }

        // difficulty
        if (typeof q.difficulty !== 'number' || q.difficulty < 1 || q.difficulty > 5) {
            errors.push(`${qLabel}: difficulty must be an integer between 1 and 5.`);
        }

        // type
        const validTypes: QuestionType[] = ['MCQ', 'Case-MCQ', 'Short Answer'];
        if (!validTypes.includes(q.type)) {
            errors.push(`${qLabel}: type must be one of: ${validTypes.join(', ')}.`);
        }

        // question
        if (!q.question || typeof q.question !== 'string') {
            errors.push(`${qLabel}: question text is required.`);
        }

        // options vs type
        if (q.type === 'Short Answer') {
            if (q.options !== null) {
                errors.push(`${qLabel}: options must be null for Short Answer.`);
            }
        } else {
            if (!Array.isArray(q.options) || q.options.length === 0) {
                errors.push(`${qLabel}: options are required for ${q.type}.`);
            }
        }

        // correct_answer
        if (q.correct_answer === undefined || q.correct_answer === null || q.correct_answer === '') {
            errors.push(`${qLabel}: correct_answer is required.`);
        }

        // explanation
        if (!q.explanation || typeof q.explanation !== 'string') {
            errors.push(`${qLabel}: explanation is required.`);
        }
    });

    return {
        valid: errors.length === 0,
        errors
    };
};
