<script lang="ts">
	import { resolve } from '$app/paths';
	import { demoReplay } from '#lib/demo-replay.js';
	import { ny2024House12 } from '#lib/ny-2024-house-12.js';

	let updateIndex = $state(0);
	let update = $derived(demoReplay.updates[updateIndex]);
	let voteTotal = $derived(
		update.candidates.reduce((total, candidate) => total + candidate.votes, 0)
	);
	let officialCandidateVoteTotal = $derived(
		ny2024House12.candidates.reduce((total, candidate) => total + candidate.votes, 0)
	);

	const numberFormat = new Intl.NumberFormat('en-US');

	function formatNumber(value: number): string {
		return numberFormat.format(value);
	}

	function getVoteShare(votes: number): number {
		return voteTotal === 0 ? 0 : Math.round((votes / voteTotal) * 1000) / 10;
	}

	function getOfficialVoteShare(votes: number): number {
		return officialCandidateVoteTotal === 0
			? 0
			: Math.round((votes / officialCandidateVoteTotal) * 1000) / 10;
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
		content="A prototype election results desk with an official historical result and a separate synthetic replay."
	/>
</svelte:head>

<div class="desk">
	<a class="skip-link" href={resolve('/#official-results')}>Skip to election results</a>

	<header class="site-header">
		<a class="brand" href={resolve('/')} aria-label="Returnline home">
			<svg aria-hidden="true" viewBox="0 0 40 40">
				<rect width="40" height="40" fill="#101820" />
				<path
					d="M8 13h20l-5-5m5 5-5 5M32 27H12l5 5m-5-5 5-5"
					fill="none"
					stroke="#ffffff"
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2.5"
				/>
			</svg>
			<span>RETURNLINE</span>
		</a>

		<nav aria-label="Main navigation">
			<a href={resolve('/#official-results')} aria-current="page">Results</a>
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

		<section class="official-results" id="official-results" aria-labelledby="official-race-title">
			<div class="official-heading">
				<div>
					<p class="eyebrow">OFFICIAL RESULTS DATABASE · 2024 GENERAL ELECTION</p>
					<h2 id="official-race-title">
						{ny2024House12.race.office}, New York's {ny2024House12.race.district}th District
					</h2>
					<p class="official-subtitle">Final result snapshot · November 5, 2024</p>
				</div>
				<span class="final-tag">FINAL RESULTS</span>
			</div>

			<div class="official-total">
				<span>Total votes in source</span>
				<strong>{formatNumber(ny2024House12.totalVotes)}</strong>
			</div>

			<ul class="official-candidates" aria-label="Official candidate vote totals">
				{#each ny2024House12.candidates as candidate, index (candidate.id)}
					<li class="official-candidate">
						<div class="official-candidate-heading">
							<div>
								<strong>{candidate.name}</strong>
								<span>{candidate.partyLines.map((line) => line.party).join(' · ')}</span>
							</div>
							<div class="official-candidate-total">
								<strong>{formatNumber(candidate.votes)}</strong>
								<span>
									{getOfficialVoteShare(candidate.votes).toFixed(1)}% of candidate votes
								</span>
							</div>
						</div>
						<div
							class="official-vote-track"
							role="img"
							aria-label={`${candidate.name}: ${formatNumber(candidate.votes)} votes, ${getOfficialVoteShare(candidate.votes).toFixed(1)} percent of candidate votes`}
						>
							<span
								class:second-candidate={index === 1}
								class="official-vote-fill"
								style={`--share: ${getOfficialVoteShare(candidate.votes)}%`}
							></span>
						</div>
						{#if candidate.partyLines.length > 1}
							<p class="party-line-detail">
								{#each candidate.partyLines as line, lineIndex (line.party)}
									{#if lineIndex > 0}<span class="party-separator" aria-hidden="true">·</span>{/if}
									{line.party}: {formatNumber(line.votes)}
								{/each}
							</p>
						{/if}
					</li>
				{/each}
			</ul>

			<div class="other-votes">
				<span>Other source-reported categories</span>
				<strong>Scattering {formatNumber(ny2024House12.otherVotes.scattering)}</strong>
				<strong>Blank {formatNumber(ny2024House12.otherVotes.blank)}</strong>
				<strong>Void {formatNumber(ny2024House12.otherVotes.void)}</strong>
			</div>

			<div class="official-source" id="source-notes">
				<p>
					Candidate shares use only votes for named candidates. The total above also includes
					scattering, blank, and void votes. Nadler's two party lines are combined for the candidate
					total and shown separately below it.
				</p>
				<div>
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<!-- These are external source links, not application routes. -->
					<a href={ny2024House12.source.contestUrl} target="_blank" rel="noreferrer">
						State contest page <span aria-hidden="true">↗</span>
					</a>
					<a href={ny2024House12.source.csvUrl} target="_blank" rel="noreferrer">
						Grand-total CSV <span aria-hidden="true">↗</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</div>
				<span>{ny2024House12.source.label}</span>
			</div>
		</section>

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

				<ul
					class="candidate-list"
					aria-label="Simulated candidate totals"
					aria-live="polite"
					aria-atomic="true"
				>
					{#each update.candidates as candidate, index (candidate.id)}
						<li class="candidate">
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
						</li>
					{/each}
				</ul>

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
						<span>Data separation</span>
					</div>
					<strong>Official result + synthetic replay</strong>
					<p>
						The historical result is static and linked to its source above. These controls change
						fictional demo data only.
					</p>
				</div>
			</aside>
		</div>
	</main>

	<footer class="site-footer">
		<span>RETURNLINE <span aria-hidden="true">/</span> CIVIC RESULTS DESK</span>
		<span>Prototype · No live election feed</span>
	</footer>
</div>

<style>
	.desk {
		width: min(1120px, calc(100% - 32px));
		margin: 0 auto;
	}

	.site-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 82px;
		border-bottom: 2px solid var(--ink);
	}

	.skip-link {
		position: fixed;
		z-index: 2;
		top: 8px;
		left: 8px;
		transform: translateY(calc(-100% - 12px));
		border: 2px solid var(--ink);
		padding: 10px 14px;
		background: var(--paper);
		color: var(--ink);
		font-size: 14px;
		font-weight: 700;
	}

	.skip-link:focus {
		transform: translateY(0);
	}

	.brand {
		display: inline-flex;
		min-height: 44px;
		align-items: center;
		gap: 10px;
		color: var(--ink);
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
		align-items: center;
		gap: 8px;
		margin-left: 16px;
	}

	.site-header nav a {
		display: flex;
		min-height: 44px;
		align-items: center;
		border-bottom: 3px solid transparent;
		padding: 8px 12px;
		color: var(--muted);
		font-size: 14px;
		text-decoration: none;
	}

	.site-header nav a[aria-current='page'] {
		border-bottom-color: var(--ink);
		color: var(--ink);
		font-weight: 700;
	}

	.prototype-tag,
	.synthetic-tag {
		border: 2px solid var(--ink);
		padding: 8px 10px;
		color: var(--ink);
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 0.09em;
	}

	main {
		padding: 40px 0 64px;
	}

	.intro {
		margin-bottom: 32px;
		border: 2px solid var(--ink);
		padding: clamp(24px, 5vw, 56px);
		background: var(--cyan);
	}

	.eyebrow {
		margin: 0;
		color: var(--muted);
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 0.12em;
		line-height: 1.4;
	}

	.intro .eyebrow {
		display: flex;
		align-items: center;
		gap: 9px;
		color: var(--ink);
	}

	.intro .eyebrow span {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--ink);
	}

	h1,
	h2,
	h3,
	p {
		margin-top: 0;
	}

	h1 {
		margin: 14px 0 12px;
		font-family: Arial, Helvetica, sans-serif;
		font-size: clamp(38px, 5vw, 62px);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.05;
	}

	.intro-copy {
		max-width: 620px;
		margin: 0;
		color: var(--ink);
		font-size: 18px;
		line-height: 1.55;
	}

	.official-results {
		margin-bottom: 36px;
		border: 2px solid var(--ink);
		padding: 24px;
		background: var(--paper);
	}

	.official-heading {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: 16px;
		padding-bottom: 18px;
		border-bottom: 1px solid var(--rule);
	}

	.official-heading .eyebrow {
		margin-bottom: 7px;
	}

	.official-heading h2 {
		margin: 0;
		font-family: Arial, Helvetica, sans-serif;
		font-size: 25px;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.official-subtitle {
		margin: 6px 0 0;
		color: var(--muted);
		font-size: 14px;
	}

	.final-tag {
		flex: 0 0 auto;
		border: 2px solid var(--ink);
		padding: 8px 10px;
		color: var(--ink);
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 0.08em;
	}

	.official-total {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding: 15px 0;
		border-bottom: 1px solid var(--rule);
	}

	.official-total span,
	.other-votes > span {
		color: var(--muted);
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 0.07em;
		text-transform: uppercase;
	}

	.official-total strong {
		font-family: 'Courier New', monospace;
		font-size: 17px;
	}

	.official-candidates {
		display: grid;
		gap: 20px;
		margin: 0;
		padding: 20px 0;
		list-style: none;
	}

	.official-candidate-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14px;
		margin-bottom: 8px;
	}

	.official-candidate-heading > div:first-child,
	.official-candidate-total {
		display: grid;
		gap: 3px;
	}

	.official-candidate-heading > div:first-child strong {
		font-size: 16px;
	}

	.official-candidate-heading > div:first-child span,
	.official-candidate-total span,
	.party-line-detail {
		color: var(--muted);
		font-size: 14px;
	}

	.official-candidate-total {
		text-align: right;
	}

	.official-candidate-total strong {
		font-family: 'Courier New', monospace;
		font-size: 16px;
	}

	.official-vote-track {
		overflow: hidden;
		height: 10px;
		border: 1px solid var(--ink);
		background: var(--track);
	}

	.official-vote-fill {
		display: block;
		width: var(--share);
		height: 100%;
		background: var(--blue);
	}

	.official-vote-fill.second-candidate {
		background: var(--rust);
	}

	.party-line-detail {
		margin: 6px 0 0;
	}

	.party-separator {
		padding: 0 4px;
	}

	.other-votes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 18px;
		border-top: 1px solid var(--rule);
		padding: 13px 0;
	}

	.other-votes > span {
		flex-basis: 100%;
	}

	.other-votes strong {
		font-family: 'Courier New', monospace;
		font-size: 14px;
		font-weight: 600;
	}

	.official-source {
		display: grid;
		gap: 8px;
		border-top: 1px solid var(--rule);
		padding-top: 13px;
	}

	.official-source p {
		max-width: 760px;
		margin: 0;
		color: var(--muted);
		font-size: 14px;
		line-height: 1.5;
	}

	.official-source > div {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 18px;
	}

	.official-source a {
		display: inline-flex;
		min-height: 44px;
		align-items: center;
		color: var(--blue);
		font-size: 14px;
		font-weight: 700;
		text-decoration-thickness: 1px;
		text-underline-offset: 3px;
	}

	.official-source > span {
		color: var(--muted);
		font-size: 13px;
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
		font-family: Arial, Helvetica, sans-serif;
		font-size: 25px;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.synthetic-tag {
		background: var(--cyan-soft);
	}

	.content-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		align-items: start;
		gap: 16px;
	}

	.results-card,
	.replay-panel {
		border: 2px solid var(--ink);
		background: var(--paper);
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
		border-bottom: 1px solid var(--rule);
	}

	.card-heading .eyebrow {
		margin-bottom: 8px;
		color: var(--muted);
	}

	.card-heading .eyebrow span {
		padding: 0 3px;
	}

	.card-heading h3,
	.replay-heading h3 {
		margin: 0;
		font-family: Arial, Helvetica, sans-serif;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.update-stamp {
		display: grid;
		gap: 4px;
		text-align: right;
	}

	.update-stamp span {
		color: var(--muted);
		font-size: 12px;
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
		border-bottom: 1px solid var(--rule);
	}

	.count-heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: 9px;
	}

	.count-heading > span {
		color: var(--muted);
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 0.09em;
	}

	.count-heading strong {
		font-family: 'Courier New', monospace;
		font-size: 15px;
	}

	.count-heading strong span {
		color: var(--muted);
		font-weight: 400;
	}

	.count-track,
	.vote-track {
		overflow: hidden;
		height: 10px;
		border: 1px solid var(--ink);
		background: var(--track);
	}

	.count-fill {
		display: block;
		height: 100%;
		background: var(--blue);
		transition: width 180ms ease-out;
	}

	.count-summary > p {
		margin: 7px 0 0;
		color: var(--muted);
		font-size: 14px;
	}

	.candidate-list {
		display: grid;
		gap: 21px;
		margin: 0;
		padding: 22px 0;
		list-style: none;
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
		font-size: 15px;
	}

	.candidate-marker {
		width: 12px;
		height: 12px;
		border: 2px solid var(--ink);
		background: var(--blue);
	}

	.candidate-marker.second-candidate {
		background: var(--rust);
	}

	.candidate-total {
		display: grid;
		gap: 2px;
		text-align: right;
	}

	.candidate-total strong {
		font-family: 'Courier New', monospace;
		font-size: 16px;
	}

	.candidate-total span {
		color: var(--muted);
		font-size: 14px;
	}

	.vote-track {
		height: 10px;
	}

	.vote-fill {
		display: block;
		width: var(--share);
		height: 100%;
		background: var(--blue);
		transition: width 180ms ease-out;
	}

	.vote-fill.second-candidate {
		background: var(--rust);
	}

	.correction-note {
		display: flex;
		gap: 10px;
		margin-bottom: 17px;
		border: 2px solid var(--rust);
		border-left-width: 6px;
		padding: 11px 12px;
		background: var(--rust-soft);
	}

	.correction-icon {
		color: var(--rust);
		font-size: 16px;
		font-weight: 700;
	}

	.correction-note strong {
		font-size: 14px;
	}

	.correction-note p {
		margin: 3px 0 0;
		color: var(--muted);
		font-size: 14px;
		line-height: 1.45;
	}

	.card-footer {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: 12px;
		border-top: 1px solid var(--rule);
		padding-top: 13px;
	}

	.card-footer p {
		max-width: 390px;
		margin: 0;
		color: var(--muted);
		font-size: 14px;
		line-height: 1.5;
	}

	.card-footer > span {
		color: var(--muted);
		font-size: 12px;
		font-weight: 700;
		text-align: right;
	}

	.replay-panel {
		padding: 22px;
	}

	.replay-heading {
		padding-bottom: 14px;
		border-bottom: 1px solid var(--rule);
	}

	.replay-heading .eyebrow {
		margin-bottom: 7px;
	}

	.replay-heading h3 {
		font-size: 20px;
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
		min-height: 44px;
		align-items: center;
		justify-content: space-between;
		border: 2px solid transparent;
		padding: 8px 10px;
		background: var(--paper);
		cursor: pointer;
		font-size: 13px;
		text-align: left;
	}

	.update-list button:hover {
		background: var(--cyan-soft);
	}

	.update-list button.active {
		border-color: var(--ink);
		background: var(--cyan-soft);
		color: var(--ink);
		font-weight: 700;
	}

	.update-list button span:last-child {
		font-family: 'Courier New', monospace;
		font-size: 13px;
	}

	.replay-actions {
		display: grid;
		gap: 9px;
	}

	.advance-button {
		display: flex;
		min-height: 48px;
		align-items: center;
		justify-content: space-between;
		border: 2px solid var(--ink);
		padding: 11px 12px;
		background: var(--blue);
		color: var(--paper);
		cursor: pointer;
		font-size: 14px;
		font-weight: 700;
	}

	.advance-button:hover:not(:disabled) {
		background: var(--blue-hover);
	}

	.advance-button:disabled {
		background: #4b585e;
		cursor: default;
	}

	.reset-button {
		min-height: 44px;
		border: 2px solid var(--ink);
		padding: 9px 12px;
		background: var(--paper);
		cursor: pointer;
		font-size: 14px;
	}

	.reset-button:hover:not(:disabled) {
		background: var(--cyan-soft);
	}

	.reset-button:disabled {
		color: var(--muted);
		cursor: default;
	}

	.source-status {
		margin-top: 22px;
		border-top: 1px solid var(--rule);
		padding-top: 14px;
	}

	.status-line {
		display: flex;
		align-items: center;
		gap: 7px;
		color: var(--muted);
		font-size: 13px;
	}

	.status-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		border: 1px solid var(--ink);
		background: var(--rust);
	}

	.source-status > strong {
		display: block;
		margin: 7px 0 5px;
		font-size: 14px;
	}

	.source-status > p {
		margin: 0;
		color: var(--muted);
		font-size: 14px;
		line-height: 1.5;
	}

	.site-footer {
		display: flex;
		justify-content: space-between;
		border-top: 2px solid var(--ink);
		padding: 16px 0 24px;
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.06em;
	}

	.site-footer span:first-child {
		font-weight: 800;
	}

	.site-footer span:first-child span {
		padding: 0 4px;
		color: var(--rust);
	}

	@media (max-width: 760px) {
		.desk {
			width: min(100% - 32px, 600px);
		}

		.site-header {
			min-height: 70px;
		}

		.site-header nav {
			gap: 8px;
			margin-left: 0;
		}

		.site-header nav a {
			font-size: 14px;
		}

		.prototype-tag {
			display: none;
		}

		main {
			padding: 38px 0 48px;
		}

		.official-results {
			padding: 18px;
		}

		.content-grid {
			grid-template-columns: 1fr;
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
		.site-header {
			min-height: auto;
			flex-wrap: wrap;
			gap: 8px 12px;
			padding: 8px 0;
		}

		.site-header nav {
			order: 1;
			width: 100%;
			justify-content: space-between;
		}

		.update-list {
			grid-template-columns: 1fr;
		}

		.brand {
			font-size: 13px;
		}

		.section-bar {
			align-items: start;
			gap: 10px;
		}

		.official-results {
			padding: 15px;
		}

		.official-heading {
			display: grid;
		}

		.synthetic-tag {
			margin-top: 5px;
			padding: 8px 10px;
			font-size: 12px;
			white-space: normal;
		}

		.final-tag {
			justify-self: start;
		}

		.results-card {
			padding: 17px;
		}

		.official-candidate-heading {
			align-items: start;
			gap: 8px;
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
		.official-vote-fill,
		.vote-fill {
			transition: none;
		}
	}
</style>
