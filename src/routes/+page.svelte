<script lang="ts">
	import { resolve } from '$app/paths';
	import { demoReplay } from '#lib/demo-replay.js';

	let updateIndex = $state(0);
	let update = $derived(demoReplay.updates[updateIndex]);
	let voteTotal = $derived(
		update.candidates.reduce((total, candidate) => total + candidate.votes, 0)
	);

	const numberFormat = new Intl.NumberFormat('en-US');

	function formatNumber(value: number): string {
		return numberFormat.format(value);
	}

	function getVoteShare(votes: number): number {
		return voteTotal === 0 ? 0 : Math.round((votes / voteTotal) * 1000) / 10;
	}

	function formatElapsed(seconds: number): string {
		const minutes = Math.floor(seconds / 60)
			.toString()
			.padStart(2, '0');
		const remainingSeconds = (seconds % 60).toString().padStart(2, '0');

		return `T+${minutes}:${remainingSeconds}`;
	}
</script>

<svelte:head>
	<title>Returnline - Results Desk Preview</title>
	<meta
		name="description"
		content="A prototype election results desk with a clearly labeled synthetic replay."
	/>
</svelte:head>

<div class="desk">
	<header class="site-header">
		<a class="brand" href={resolve('/')} aria-label="Returnline home">
			<svg aria-hidden="true" viewBox="0 0 40 40">
				<rect width="40" height="40" rx="8" fill="#202a27" />
				<path
					d="M8 13h20l-5-5m5 5-5 5M32 27H12l5 5m-5-5 5-5"
					fill="none"
					stroke="#f3f1e9"
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2.5"
				/>
			</svg>
			<span>RETURNLINE</span>
		</a>

		<nav aria-label="Main navigation">
			<a href={resolve('/#results')} aria-current="page">Results</a>
			<a href={resolve('/#source-notes')}>Data &amp; methodology</a>
		</nav>

		<span class="prototype-tag">PROTOTYPE</span>
	</header>

	<main>
		<section class="intro" aria-labelledby="page-title">
			<p class="eyebrow"><span aria-hidden="true"></span> CIVIC RESULTS DESK</p>
			<h1 id="page-title">Results that show their work.</h1>
			<p class="intro-copy">
				A prototype for making changing results, data sources, and corrections legible to everyone.
			</p>
		</section>

		<aside class="source-notice" id="source-notes" aria-labelledby="source-title">
			<div class="source-icon" aria-hidden="true">i</div>
			<div>
				<p class="eyebrow">OFFICIAL DATASET</p>
				<h2 id="source-title">New York 2024 certified results - import pending</h2>
				<p>
					The published totals will come from the New York State Board of Elections. No official
					results are displayed in this preview.
				</p>
			</div>
			<a
				class="source-link"
				href="https://elections.ny.gov/system/files/documents/2024/12/2024-ge-results-certification.xlsx"
				target="_blank"
				rel="noreferrer"
			>
				View source
				<span aria-hidden="true">↗</span>
			</a>
		</aside>

		<div class="section-bar" id="results">
			<div>
				<p class="eyebrow">REPLAY WORKBENCH</p>
				<h2>Follow a simulated update</h2>
			</div>
			<span class="synthetic-tag">SYNTHETIC SCENARIO</span>
		</div>

		<div class="content-grid">
			<section class="results-card" aria-labelledby="race-title">
				<div class="card-heading">
					<div>
						<p class="eyebrow">
							{demoReplay.race.office} <span>·</span>
							{demoReplay.race.jurisdiction}
						</p>
						<h3 id="race-title">{demoReplay.scenarioLabel}</h3>
					</div>
					<div class="update-stamp" aria-live="polite">
						<span>DEMO UPDATE {update.updateNumber} / {demoReplay.updates.length}</span>
						<strong>{formatElapsed(update.elapsedSeconds)}</strong>
					</div>
				</div>

				<div class="count-summary">
					<div class="count-heading">
						<span>REPORTING UNITS</span>
						<strong>
							{update.reportedUnits.reported} <span>/ {update.reportedUnits.total}</span>
						</strong>
					</div>
					<div
						class="count-track"
						role="progressbar"
						aria-label="Simulated reporting units"
						aria-valuemin={0}
						aria-valuemax={update.reportedUnits.total}
						aria-valuenow={update.reportedUnits.reported}
					>
						<span
							class="count-fill"
							style:width={`${(update.reportedUnits.reported / update.reportedUnits.total) * 100}%`}
						></span>
					</div>
					<p>Demo progress only - not a real precinct or reporting-unit count.</p>
				</div>

				<div class="candidate-list" aria-label="Simulated candidate totals">
					{#each update.candidates as candidate, index (candidate.id)}
						<div class="candidate">
							<div class="candidate-heading">
								<div>
									<span
										class:second-candidate={index === 1}
										class="candidate-marker"
										aria-hidden="true"
									></span>
									<strong>{candidate.name}</strong>
								</div>
								<div class="candidate-total">
									<strong>{formatNumber(candidate.votes)}</strong>
									<span>{getVoteShare(candidate.votes).toFixed(1)}% of demo votes</span>
								</div>
							</div>
							<div
								class="vote-track"
								role="img"
								aria-label={`${candidate.name}: ${formatNumber(candidate.votes)} simulated votes, ${getVoteShare(candidate.votes).toFixed(1)} percent of demo votes`}
								style={`--share: ${getVoteShare(candidate.votes)}%`}
							>
								<span class:second-candidate={index === 1} class="vote-fill"></span>
							</div>
						</div>
					{/each}
				</div>

				{#if update.correctionNote}
					<div class="correction-note" role="status">
						<span class="correction-icon" aria-hidden="true">↺</span>
						<div>
							<strong>Correction in this simulated update</strong>
							<p>{update.correctionNote}</p>
						</div>
					</div>
				{/if}

				<div class="card-footer">
					<p>{demoReplay.disclaimer}</p>
					<span>{demoReplay.sourceLabel}</span>
				</div>
			</section>

			<aside class="replay-panel" aria-label="Replay controls and source status">
				<div class="replay-heading">
					<p class="eyebrow">SIMULATION CONTROLS</p>
					<h3>Move through updates</h3>
				</div>

				<ol class="update-list" aria-label="Replay updates">
					{#each demoReplay.updates as item, index (item.updateNumber)}
						<li>
							<button
								class:active={updateIndex === index}
								type="button"
								aria-pressed={updateIndex === index}
								onclick={() => (updateIndex = index)}
							>
								<span>Update {item.updateNumber}</span>
								<span>{formatElapsed(item.elapsedSeconds)}</span>
							</button>
						</li>
					{/each}
				</ol>

				<div class="replay-actions">
					<button
						class="advance-button"
						type="button"
						disabled={updateIndex === demoReplay.updates.length - 1}
						onclick={() => (updateIndex = Math.min(updateIndex + 1, demoReplay.updates.length - 1))}
					>
						{updateIndex === demoReplay.updates.length - 1
							? 'Replay complete'
							: 'Advance simulation'}
						<span aria-hidden="true">→</span>
					</button>
					<button
						class="reset-button"
						type="button"
						disabled={updateIndex === 0}
						onclick={() => (updateIndex = 0)}
					>
						Restart replay
					</button>
				</div>

				<div class="source-status">
					<div class="status-line">
						<span class="status-dot" aria-hidden="true"></span>
						<span>Certified results import</span>
					</div>
					<strong>Not yet connected</strong>
					<p>
						Next: inspect the official workbook fields and map them to the validated results model.
					</p>
				</div>
			</aside>
		</div>
	</main>

	<footer class="site-footer">
		<span>RETURNLINE <span aria-hidden="true">/</span> CIVIC RESULTS DESK</span>
		<span>Prototype · No live election data</span>
	</footer>
</div>

<style>
	.desk {
		width: min(1120px, calc(100% - 48px));
		margin: 0 auto;
	}

	.site-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 84px;
		border-bottom: 1px solid #d9d8d0;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		color: #202a27;
		font-size: 13px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-decoration: none;
	}

	.brand svg {
		width: 34px;
		height: 34px;
	}

	.site-header nav {
		display: flex;
		gap: 28px;
		margin-left: 60px;
	}

	.site-header nav a {
		color: #606a65;
		font-size: 13px;
		text-decoration: none;
	}

	.site-header nav a[aria-current='page'] {
		color: #202a27;
		font-weight: 700;
	}

	.prototype-tag,
	.synthetic-tag {
		border: 1px solid #c9c9bd;
		border-radius: 999px;
		padding: 7px 10px;
		color: #59645f;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.09em;
	}

	main {
		padding: 52px 0 70px;
	}

	.intro {
		max-width: 720px;
		margin-bottom: 35px;
	}

	.eyebrow {
		margin: 0;
		color: #596760;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.12em;
		line-height: 1.5;
	}

	.intro .eyebrow {
		display: flex;
		align-items: center;
		gap: 9px;
	}

	.intro .eyebrow span {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #bd714d;
	}

	h1,
	h2,
	h3,
	p {
		margin-top: 0;
	}

	h1 {
		margin: 14px 0 10px;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(36px, 5vw, 56px);
		font-weight: 400;
		letter-spacing: -0.045em;
		line-height: 1.08;
	}

	.intro-copy {
		max-width: 580px;
		margin: 0;
		color: #606a65;
		font-size: 16px;
		line-height: 1.6;
	}

	.source-notice {
		display: grid;
		grid-template-columns: 30px 1fr auto;
		align-items: center;
		gap: 15px;
		margin-bottom: 38px;
		border: 1px solid #d5d5c9;
		border-radius: 6px;
		padding: 18px 20px;
		background: #eeede5;
	}

	.source-icon {
		display: grid;
		width: 26px;
		height: 26px;
		place-items: center;
		border: 1px solid #858d85;
		border-radius: 50%;
		color: #45554d;
		font-family: Georgia, serif;
		font-weight: 700;
	}

	.source-notice .eyebrow {
		margin-bottom: 4px;
	}

	.source-notice h2 {
		margin-bottom: 3px;
		font-size: 14px;
		font-weight: 700;
	}

	.source-notice p:not(.eyebrow) {
		margin: 0;
		color: #606a65;
		font-size: 12px;
		line-height: 1.5;
	}

	.source-link {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		color: #315d50;
		font-size: 12px;
		font-weight: 700;
		text-decoration-thickness: 1px;
		text-underline-offset: 3px;
		white-space: nowrap;
	}

	.section-bar {
		display: flex;
		align-items: end;
		justify-content: space-between;
		margin-bottom: 15px;
	}

	.section-bar .eyebrow {
		margin-bottom: 5px;
	}

	.section-bar h2 {
		margin: 0;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 24px;
		font-weight: 400;
		letter-spacing: -0.02em;
	}

	.synthetic-tag {
		border-color: #dbb89c;
		background: #f3e8dc;
		color: #8b4e2f;
	}

	.content-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		align-items: start;
		gap: 16px;
	}

	.results-card,
	.replay-panel {
		border: 1px solid #d9d8d0;
		border-radius: 7px;
		background: #fbfaf6;
	}

	.results-card {
		padding: 24px;
	}

	.card-heading {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: 16px;
		padding-bottom: 20px;
		border-bottom: 1px solid #e2e1da;
	}

	.card-heading .eyebrow {
		margin-bottom: 8px;
		color: #65726b;
	}

	.card-heading .eyebrow span {
		padding: 0 3px;
	}

	.card-heading h3,
	.replay-heading h3 {
		margin: 0;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 22px;
		font-weight: 400;
		letter-spacing: -0.02em;
	}

	.update-stamp {
		display: grid;
		gap: 4px;
		text-align: right;
	}

	.update-stamp span {
		color: #68716c;
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.08em;
		white-space: nowrap;
	}

	.update-stamp strong {
		font-family: 'Courier New', monospace;
		font-size: 13px;
		font-weight: 700;
	}

	.count-summary {
		padding: 20px 0 23px;
		border-bottom: 1px solid #e2e1da;
	}

	.count-heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: 9px;
	}

	.count-heading > span {
		color: #68716c;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.09em;
	}

	.count-heading strong {
		font-family: 'Courier New', monospace;
		font-size: 15px;
	}

	.count-heading strong span {
		color: #68716c;
		font-weight: 400;
	}

	.count-track,
	.vote-track {
		overflow: hidden;
		height: 8px;
		border-radius: 99px;
		background: #e8e7df;
	}

	.count-fill {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: #315d50;
		transition: width 180ms ease-out;
	}

	.count-summary > p {
		margin: 7px 0 0;
		color: #727a74;
		font-size: 11px;
	}

	.candidate-list {
		display: grid;
		gap: 21px;
		padding: 22px 0;
	}

	.candidate-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 9px;
	}

	.candidate-heading > div:first-child {
		display: flex;
		align-items: center;
		gap: 9px;
	}

	.candidate-heading > div:first-child strong {
		font-size: 13px;
	}

	.candidate-marker {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: #315d50;
	}

	.candidate-marker.second-candidate {
		background: #b87849;
	}

	.candidate-total {
		display: grid;
		gap: 2px;
		text-align: right;
	}

	.candidate-total strong {
		font-family: 'Courier New', monospace;
		font-size: 14px;
	}

	.candidate-total span {
		color: #68716c;
		font-size: 10px;
	}

	.vote-track {
		height: 6px;
	}

	.vote-fill {
		display: block;
		width: var(--share);
		height: 100%;
		border-radius: inherit;
		background: #315d50;
		transition: width 180ms ease-out;
	}

	.vote-fill.second-candidate {
		background: #b87849;
	}

	.correction-note {
		display: flex;
		gap: 10px;
		margin-bottom: 17px;
		border-left: 3px solid #b87849;
		padding: 11px 12px;
		background: #f5eee5;
	}

	.correction-icon {
		color: #8b4e2f;
		font-size: 16px;
		font-weight: 700;
	}

	.correction-note strong {
		font-size: 11px;
	}

	.correction-note p {
		margin: 3px 0 0;
		color: #5f665f;
		font-size: 11px;
		line-height: 1.45;
	}

	.card-footer {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: 12px;
		border-top: 1px solid #e2e1da;
		padding-top: 13px;
	}

	.card-footer p {
		max-width: 390px;
		margin: 0;
		color: #68716c;
		font-size: 10px;
		line-height: 1.5;
	}

	.card-footer > span {
		color: #68716c;
		font-size: 9px;
		font-weight: 700;
		text-align: right;
	}

	.replay-panel {
		padding: 20px;
	}

	.replay-heading {
		padding-bottom: 14px;
		border-bottom: 1px solid #e2e1da;
	}

	.replay-heading .eyebrow {
		margin-bottom: 7px;
	}

	.replay-heading h3 {
		font-size: 18px;
	}

	.update-list {
		display: grid;
		gap: 5px;
		margin: 14px 0 16px;
		padding: 0;
		list-style: none;
	}

	.update-list button {
		display: flex;
		width: 100%;
		align-items: center;
		justify-content: space-between;
		border: 1px solid transparent;
		border-radius: 4px;
		padding: 9px 10px;
		background: transparent;
		cursor: pointer;
		font-size: 11px;
		text-align: left;
	}

	.update-list button:hover {
		background: #f1f0e9;
	}

	.update-list button.active {
		border-color: #d7ddd4;
		background: #edf1eb;
		color: #274c40;
		font-weight: 700;
	}

	.update-list button span:last-child {
		font-family: 'Courier New', monospace;
		font-size: 10px;
	}

	.replay-actions {
		display: grid;
		gap: 9px;
	}

	.advance-button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		border: 0;
		border-radius: 4px;
		padding: 11px 12px;
		background: #315d50;
		color: #fffdf6;
		cursor: pointer;
		font-size: 11px;
		font-weight: 700;
	}

	.advance-button:hover:not(:disabled) {
		background: #254a3f;
	}

	.advance-button:disabled {
		background: #64746d;
		cursor: default;
	}

	.reset-button {
		border: 1px solid #d3d4ca;
		border-radius: 4px;
		padding: 9px 12px;
		background: transparent;
		cursor: pointer;
		font-size: 11px;
	}

	.reset-button:hover:not(:disabled) {
		background: #f1f0e9;
	}

	.reset-button:disabled {
		color: #8b918c;
		cursor: default;
	}

	.source-status {
		margin-top: 22px;
		border-top: 1px solid #e2e1da;
		padding-top: 14px;
	}

	.status-line {
		display: flex;
		align-items: center;
		gap: 7px;
		color: #68716c;
		font-size: 10px;
	}

	.status-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #b87849;
	}

	.source-status > strong {
		display: block;
		margin: 7px 0 5px;
		font-size: 12px;
	}

	.source-status > p {
		margin: 0;
		color: #68716c;
		font-size: 10px;
		line-height: 1.5;
	}

	.site-footer {
		display: flex;
		justify-content: space-between;
		border-top: 1px solid #d9d8d0;
		padding: 16px 0 24px;
		color: #68716c;
		font-size: 9px;
		letter-spacing: 0.06em;
	}

	.site-footer span:first-child {
		font-weight: 800;
	}

	.site-footer span:first-child span {
		padding: 0 4px;
		color: #b87849;
	}

	:global(a:focus-visible),
	button:focus-visible {
		outline: 3px solid #b87849;
		outline-offset: 3px;
	}

	@media (max-width: 760px) {
		.desk {
			width: min(100% - 32px, 600px);
		}

		.site-header {
			min-height: 70px;
		}

		.site-header nav {
			gap: 14px;
			margin-left: 0;
		}

		.site-header nav a {
			font-size: 11px;
		}

		.prototype-tag {
			display: none;
		}

		main {
			padding: 38px 0 48px;
		}

		.source-notice {
			grid-template-columns: 26px 1fr;
			padding: 15px;
		}

		.source-link {
			grid-column: 2;
			justify-self: start;
		}

		.content-grid {
			grid-template-columns: 1fr;
		}

		.replay-panel {
			order: -1;
		}

		.update-list {
			grid-template-columns: repeat(3, 1fr);
		}

		.update-list button {
			display: grid;
			gap: 4px;
			justify-items: start;
		}
	}

	@media (max-width: 480px) {
		.site-header nav a:last-child {
			display: none;
		}

		.brand {
			font-size: 11px;
		}

		.section-bar {
			align-items: start;
			gap: 10px;
		}

		.synthetic-tag {
			margin-top: 5px;
			padding: 6px 7px;
			font-size: 8px;
			white-space: nowrap;
		}

		.results-card {
			padding: 17px;
		}

		.card-heading {
			display: grid;
		}

		.update-stamp {
			display: flex;
			align-items: center;
			justify-content: space-between;
			text-align: left;
		}

		.card-footer {
			display: grid;
		}

		.card-footer > span {
			text-align: left;
		}

		.site-footer {
			display: grid;
			gap: 5px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.count-fill,
		.vote-fill {
			transition: none;
		}
	}
</style>
