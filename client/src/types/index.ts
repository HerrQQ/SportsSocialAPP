export interface User {
    id: string;
    phone?: string;
    nickname: string;
    avatarUrl?: string;
    gender?: 'male' | 'female' | 'other';
    birthday?: string;
    city?: string;
    bio?: string;
    realName?: string;
    idCardVerified: boolean;
    balance: number;
    membershipType: 'free' | 'vip_monthly' | 'vip_yearly' | 'lifetime';
    membershipActive: boolean;
}

export interface SkillTag {
    id: string;
    userId: string;
    sportType: SportType;
    level: SkillLevel;
    yearsPlayed?: number;
    strengths?: string;
    playStyle?: string;
    singlesDoubles?: string;
    isVerified: boolean;
}

export interface Post {
    id: string;
    userId: string;
    type: PostType;
    sportType?: SportType;
    title: string;
    description: string;
    requiredLevel?: SkillLevel;
    genderPreference?: string;
    rewardAmount: number;
    rewardType: RewardType;
    city?: string;
    location?: string;
    scheduledTime?: string;
    maxParticipants: number;
    currentParticipants: number;
    status: 'active' | 'matched' | 'completed' | 'cancelled';
    templateData?: string;
    viewCount: number;
    createdAt: string;
    expiresAt?: string;
    // join fields
    nickname?: string;
    avatarUrl?: string;
    userGender?: string;
    idCardVerified?: number;
    matchedCount?: number;
    userCity?: string;
    userBio?: string;
    avgRating?: number;
    reviewCount?: number;
}

export interface MatchRequest {
    id: string;
    postId: string;
    fromUserId: string;
    toUserId: string;
    message?: string;
    status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
    createdAt: string;
    // join fields
    nickname?: string;
    avatarUrl?: string;
    gender?: string;
    city?: string;
    postTitle?: string;
    postType?: string;
    sportType?: string;
}

export interface Review {
    id: string;
    matchRequestId: string;
    reviewerId: string;
    revieweeId: string;
    rating: number;
    tags?: string;
    comment?: string;
    createdAt: string;
    reviewerName?: string;
    reviewerAvatar?: string;
}

export interface Transaction {
    id: string;
    userId: string;
    type: string;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    description: string;
    createdAt: string;
}

export type SportType = 'badminton' | 'table_tennis' | 'tennis' | 'basketball' | 'soccer' | 'running' | 'swimming' | 'other';
export type SkillLevel = 'beginner' | 'amateur' | 'intermediate' | 'advanced' | 'professional' | 'coach';
export type PostType = 'find_partner' | 'find_opponent' | 'find_coach' | 'find_student' | 'dining' | 'travel' | 'other';
export type RewardType = 'free' | 'aa' | 'paid' | 'negotiable';
