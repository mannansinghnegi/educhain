
export enum SkillLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
  EXPERT = 'Expert'
}

export interface SkillBadge {
  id: string;
  tokenId: string;
  studentName: string;
  studentWallet: string;
  skillName: string;
  level: SkillLevel;
  issuer: string;
  issuedDate: string;
  description: string;
  imageUrl: string;
  hash: string;
}

export interface Transaction {
  id: string;
  type: 'MINT' | 'TRANSFER' | 'BURN';
  timestamp: string;
  from: string;
  to: string;
  tokenId: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
}

export type ViewState = 'WALLET' | 'UNIVERSITY' | 'VERIFIER' | 'EXPLORER';
