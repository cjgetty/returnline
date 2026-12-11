import { z } from 'zod';

export const candidateResultSchema = z
	.object({
		id: z.string().min(1),
		name: z.string().min(1),
		votes: z.number().int().nonnegative()
	})
	.strict();

const partyLineSchema = z
	.object({
		party: z.string().min(1),
		votes: z.number().int().nonnegative()
	})
	.strict();

const officialCandidateSchema = z
	.object({
		id: z.string().min(1),
		name: z.string().min(1),
		votes: z.number().int().nonnegative(),
		partyLines: z.array(partyLineSchema).min(1)
	})
	.strict()
	.refine(
		(candidate) =>
			candidate.partyLines.reduce((total, line) => total + line.votes, 0) === candidate.votes,
		{
			message: 'Candidate votes must equal the sum of their party-line votes.',
			path: ['votes']
		}
	);

export const officialRaceSchema = z
	.object({
		mode: z.literal('official-results'),
		election: z.string().min(1),
		race: z
			.object({
				office: z.string().min(1),
				jurisdiction: z.string().min(1),
				district: z.string().min(1)
			})
			.strict(),
		candidates: z.array(officialCandidateSchema).min(2),
		otherVotes: z
			.object({
				scattering: z.number().int().nonnegative(),
				blank: z.number().int().nonnegative(),
				void: z.number().int().nonnegative()
			})
			.strict(),
		totalVotes: z.number().int().nonnegative(),
		source: z
			.object({
				label: z.string().min(1),
				contestUrl: z.url(),
				csvUrl: z.url()
			})
			.strict()
	})
	.strict()
	.refine(
		(race) =>
			new Set(race.candidates.map((candidate) => candidate.id)).size === race.candidates.length,
		{
			message: 'Candidate IDs must be unique within a race.',
			path: ['candidates']
		}
	)
	.refine(
		(race) =>
			race.candidates.reduce((total, candidate) => total + candidate.votes, 0) +
				race.otherVotes.scattering +
				race.otherVotes.blank +
				race.otherVotes.void ===
			race.totalVotes,
		{
			message: 'Candidate and other vote totals must equal the source total.',
			path: ['totalVotes']
		}
	);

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
export type OfficialRace = z.infer<typeof officialRaceSchema>;
export type SyntheticRaceUpdate = z.infer<typeof syntheticRaceUpdateSchema>;
export type SyntheticReplay = z.infer<typeof syntheticReplaySchema>;
