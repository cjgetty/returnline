import { describe, expect, it } from 'vitest';
import { demoReplay } from './demo-replay';
import { ny2024House12 } from './ny-2024-house-12';
import { officialRaceSchema, syntheticReplaySchema } from './results';

describe('official results', () => {
	it('aggregates fusion-party lines and reconciles the source total', () => {
		const nadler = ny2024House12.candidates[0];

		expect(nadler.votes).toBe(260165);
		expect(nadler.partyLines.map((line) => line.votes)).toEqual([243111, 17054]);
		expect(
			ny2024House12.candidates.reduce((total, candidate) => total + candidate.votes, 0) +
				ny2024House12.otherVotes.scattering +
				ny2024House12.otherVotes.blank +
				ny2024House12.otherVotes.void
		).toBe(ny2024House12.totalVotes);
	});

	it('rejects candidate and source totals that do not reconcile', () => {
		const invalidRace = structuredClone(ny2024House12);
		invalidRace.otherVotes.blank -= 1;

		expect(() => officialRaceSchema.parse(invalidRace)).toThrow(
			'Candidate and other vote totals must equal the source total.'
		);
	});
});

describe('synthetic results replay', () => {
	it('marks the replay as synthetic and preserves corrections', () => {
		expect(demoReplay.mode).toBe('synthetic-replay');
		expect(demoReplay.disclaimer).toContain('not official or historical');
		expect(demoReplay.updates[2].correctionNote).toBeTruthy();
	});

	it('rejects reporting-unit counts above the total', () => {
		const invalidReplay = structuredClone(demoReplay);
		invalidReplay.updates[0].reportedUnits.reported = 21;

		expect(() => syntheticReplaySchema.parse(invalidReplay)).toThrow(
			'Reported units cannot exceed total units.'
		);
	});

	it('rejects duplicate candidate IDs within an update', () => {
		const invalidReplay = structuredClone(demoReplay);
		invalidReplay.updates[0].candidates[1].id = 'candidate-a';

		expect(() => syntheticReplaySchema.parse(invalidReplay)).toThrow(
			'Candidate IDs must be unique within an update.'
		);
	});

	it('rejects out-of-order replay updates', () => {
		const invalidReplay = structuredClone(demoReplay);
		invalidReplay.updates[1].elapsedSeconds = 0;

		expect(() => syntheticReplaySchema.parse(invalidReplay)).toThrow(
			'Replay updates must be sequential and have increasing elapsed times.'
		);
	});
});
