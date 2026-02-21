export const calculateNextReviewDate = (isCorrect: boolean, currentStreak: number): { nextReviewDate: Date; newStreak: number } => {
    const today = new Date();

    if (!isCorrect) {
        const nextReviewDate = new Date(today);
        nextReviewDate.setDate(today.getDate() + 1);
        return { nextReviewDate, newStreak: 0 };
    }

    const newStreak = currentStreak + 1;
    const nextReviewDate = new Date(today);

    if (newStreak === 1) {
        nextReviewDate.setDate(today.getDate() + 3);
    } else if (newStreak === 2) {
        nextReviewDate.setDate(today.getDate() + 7);
    } else {
        nextReviewDate.setDate(today.getDate() + 15);
    }

    return { nextReviewDate, newStreak };
};
