import { z } from "zod";

export const GenderSchema = z.enum(["M", "F"]);

export const PhotoSchema = z.object({
  src: z.string().nullable(),
  alt: z.string(),
});

export const ProfileSchema = z.object({
  birthYear: z.number().int().nullable(),
  job: z.string().nullable(),
  region: z.string().nullable(),
});

export const ParticipantSchema = z.object({
  seasonNo: z.number().int().positive(),
  gender: GenderSchema,
  handle: z.string().min(1),
  photo: PhotoSchema,
  instagram: z.string().nullable(),
  profile: ProfileSchema,
  sources: z.array(z.string().url()),
  bio: z.string().nullable().default(null),
  bioSources: z.array(z.string().url()).default([]),
  finalChoice: z.string().nullable(),
});

export const EpisodeSchema = z.object({
  ep: z.number().int().positive(),
  airDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD 형식이어야 합니다"),
});

export const SeasonSchema = z.object({
  seasonNo: z.number().int().positive(),
  label: z.string().min(1),
  episodes: z.array(EpisodeSchema).min(1),
  participants: z.array(ParticipantSchema),
});

export const ShowInfoSchema = z.object({
  titleKo: z.string(),
  titleEn: z.string(),
  officialVod: z.string().url(),
});

export type Gender = z.infer<typeof GenderSchema>;
export type Photo = z.infer<typeof PhotoSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Participant = z.infer<typeof ParticipantSchema>;
export type Episode = z.infer<typeof EpisodeSchema>;
export type Season = z.infer<typeof SeasonSchema>;
export type ShowInfo = z.infer<typeof ShowInfoSchema>;

/**
 * 클라이언트 컴포넌트로 내려보내는 경량 타입.
 * bio·sources 등 무거운 필드를 빼서 RSC payload(HTML 크기)를 줄인다.
 */
export type ParticipantRef = Pick<Participant, "seasonNo" | "gender" | "handle">;
export type ParticipantCardData = ParticipantRef &
  Pick<Participant, "profile"> & {
    /** 서로 선택한 최종 커플 상대 이름. 없으면 `null` */
    couple: string | null;
  };
export interface SeasonCardData {
  seasonNo: number;
  label: string;
  participants: ParticipantCardData[];
}
export type SeasonNavItem = Pick<Season, "seasonNo">;
