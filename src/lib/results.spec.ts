import { describe, expect, it } from 'vitest';
import { demoReplay } from './demo-replay';
import { syntheticReplaySchema } from './results';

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
