// 复用于 Web 版和小程序版
export interface User {
    id: string;
    phone?: string;
    nickname: string;
    avatarUrl?: string;
    gender?: 'male' | 'female' | 'other';
    city?: string;
    bio?: string;
    idCardVerified: boolean;
    balance: number;
    membershipType: string;
}

export interface Post {
    id: string;
    userId: string;
    type: string;
    sportType?: string;
    title: string;
    description: string;
    requiredLevel?: string;
    genderPreference?: string;
    rewardAmount: number;
    rewardType: string;
    city?: string;
    location?: string;
    maxParticipants: number;
    currentParticipants: number;
    status: string;
    viewCount: number;
    createdAt: string;
    nickname?: string;
    avatarUrl?: string;
    idCardVerified?: number;
    avgRating?: number;
    reviewCount?: number;
}

export interface MatchRequest {
    id: string;
    postId: string;
    fromUserId: string;
    toUserId: string;
    message?: string;
    status: string;
    createdAt: string;
    nickname?: string;
    postTitle?: string;
    sportType?: string;
}
