import { syntheticReplaySchema } from './results';

export const demoReplay = syntheticReplaySchema.parse({
	mode: 'synthetic-replay',
	scenarioLabel: 'Demo district - simulated count',
	disclaimer: 'Synthetic scenario only. This is not official or historical election data.',
	race: {
		office: 'U.S. House',
		jurisdiction: 'Fictional demo district'
	},
	sourceLabel: 'Synthetic training scenario',
	updates: [
		{
			updateNumber: 1,
			elapsedSeconds: 0,
			reportedUnits: { reported: 8, total: 20 },
			candidates: [
				{ id: 'candidate-a', name: 'Candidate A', votes: 2400 },
				{ id: 'candidate-b', name: 'Candidate B', votes: 2100 }
			]
		},
		{
			updateNumber: 2,
			elapsedSeconds: 45,
			reportedUnits: { reported: 16, total: 20 },
			candidates: [
				{ id: 'candidate-a', name: 'Candidate A', votes: 5200 },
				{ id: 'candidate-b', name: 'Candidate B', votes: 4900 }
			]
		},
		{
			updateNumber: 3,
			elapsedSeconds: 90,
			reportedUnits: { reported: 20, total: 20 },
			candidates: [
				{ id: 'candidate-a', name: 'Candidate A', votes: 5180 },
				{ id: 'candidate-b', name: 'Candidate B', votes: 4920 }
			],
			correctionNote: 'This simulated update corrects a prior vote total.'
		}
	]
});
