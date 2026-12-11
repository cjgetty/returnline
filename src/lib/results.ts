import { z } from 'zod';

export const candidateResultSchema = z
	.object({
		id: z.string().min(1),
		name: z.string().min(1),
		votes: z.number().int().nonnegative()
	})
	.strict();

export const syntheticRaceUpdateSchema = z
	.object({
		updateNumber: z.number().int().positive(),
		elapsedSeconds: z.number().int().nonnegative(),
		reportedUnits: z
			.object({
				reported: z.number().int().nonnegative(),
				total: z.number().int().positive()
			})
			.strict(),
		candidates: z.array(candidateResultSchema).min(2),
		correctionNote: z.string().min(1).optional()
	})
	.strict()
	.refine((update) => update.reportedUnits.reported <= update.reportedUnits.total, {
		message: 'Reported units cannot exceed total units.',
		path: ['reportedUnits', 'reported']
	})
	.refine(
		(update) =>
			new Set(update.candidates.map((candidate) => candidate.id)).size === update.candidates.length,
		{
			message: 'Candidate IDs must be unique within an update.',
			path: ['candidates']
		}
	);

export const syntheticReplaySchema = z
	.object({
		mode: z.literal('synthetic-replay'),
		scenarioLabel: z.string().min(1),
		disclaimer: z.literal(
			'Synthetic scenario only. This is not official or historical election data.'
		),
		race: z
			.object({
				office: z.string().min(1),
				jurisdiction: z.string().min(1)
			})
			.strict(),
		sourceLabel: z.literal('Synthetic training scenario'),
		updates: z.array(syntheticRaceUpdateSchema).min(1)
	})
	.strict()
	.refine(
		(replay) =>
			replay.updates.every(
				(update, index) =>
					update.updateNumber === index + 1 &&
					(index === 0 || update.elapsedSeconds > replay.updates[index - 1].elapsedSeconds)
			),
		{
			message: 'Replay updates must be sequential and have increasing elapsed times.',
			path: ['updates']
		}
	);

export type CandidateResult = z.infer<typeof candidateResultSchema>;
export type SyntheticRaceUpdate = z.infer<typeof syntheticRaceUpdateSchema>;
export type SyntheticReplay = z.infer<typeof syntheticReplaySchema>;
