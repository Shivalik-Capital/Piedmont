'use client';

import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Calendar,
  Activity,
  Award,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import {
  HISTORICAL_EPISODES,
  HistoricalEpisode,
  CrisisDaySnapshot,
} from '../lib/historical-database';

type ViewMode = 'selection' | 'simulator';

export default function ReplaySimulatorPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('selection');
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string>('gfc-2008');

  const [currentDayIndex, setCurrentDayIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 5 | 20>(1);
  const [hideFutureNotes, setHideFutureNotes] = useState<boolean>(true);

  const [selectedThesis, setSelectedThesis] = useState<
    'accumulate_quality' | 'cash_preservation' | 'aggressive_beta'
  >('accumulate_quality');
  const [simHorizon, setSimHorizon] = useState<'+1W' | '+1M' | '+3M' | '+6M' | '+1Y'>('+1M');
  const [simRevealed, setSimRevealed] = useState<boolean>(false);

  const activeEpisode: HistoricalEpisode =
    HISTORICAL_EPISODES.find((r) => r.id === selectedEpisodeId) ||
    HISTORICAL_EPISODES[0];

  const totalDays = activeEpisode.days.length;
  const safeDayIndex = Math.min(Math.max(0, currentDayIndex), totalDays - 1);
  const activeDay: CrisisDaySnapshot = activeEpisode.days[safeDayIndex];

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && viewMode === 'simulator') {
      const delay = playbackSpeed === 1 ? 2600 : playbackSpeed === 5 ? 900 : 400;
      interval = setInterval(() => {
        setCurrentDayIndex((prev) => {
          if (prev >= totalDays - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, delay);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, playbackSpeed, totalDays, viewMode]);

  const handleSelectCrisis = (id: string) => {
    setSelectedEpisodeId(id);
    setCurrentDayIndex(0);
    setSimRevealed(false);
    setIsPlaying(false);
    setViewMode('simulator');
  };

  const handlePrevDay = () => {
    if (currentDayIndex > 0) {
      setCurrentDayIndex(currentDayIndex - 1);
      setSimRevealed(false);
    }
  };

  const handleNextDay = () => {
    if (currentDayIndex < totalDays - 1) {
      setCurrentDayIndex(currentDayIndex + 1);
      setSimRevealed(false);
    }
  };

  const computeSimulationResult = () => {
    const phase = activeDay.phase;
    let factor = 1.0;
    let maxDrawdown = '-12.4%';
    let verdict = 'Capital Preserved';
    let commentary = '';

    if (phase === 'onset' || phase === 'acceleration') {
      if (simHorizon === '+1W') {
        factor = selectedThesis === 'cash_preservation' ? 1.0 : 0.94;
        maxDrawdown = '-11.2%';
      } else if (simHorizon === '+1M') {
        factor = selectedThesis === 'cash_preservation' ? 1.01 : 0.78;
        maxDrawdown = '-24.5%';
      } else if (simHorizon === '+3M') {
        factor =
          selectedThesis === 'cash_preservation'
            ? 1.02
            : selectedThesis === 'accumulate_quality'
            ? 0.72
            : 0.61;
        maxDrawdown = '-39.0%';
      } else {
        factor = selectedThesis === 'accumulate_quality' ? 1.18 : 1.05;
        maxDrawdown = '-41.0%';
      }

      if (selectedThesis === 'cash_preservation') {
        verdict = 'Defensive Outperformance';
        commentary =
          'Holding high liquidity during early panic sheltered capital from forced margin drops while preserving dry powder for lower levels.';
      } else if (selectedThesis === 'accumulate_quality') {
        verdict = 'Early Drawdown, Strong Recovery';
        commentary =
          'Stepping in early created a mark-to-market dip at first, though top franchises recovered once policy easing arrived.';
      } else {
        verdict = 'High Volatility Risk';
        commentary =
          'Leveraged cyclicals suffered heavy drawdowns during early global liquidity stress.';
      }
    } else if (phase === 'capitulation' || phase === 'peak_panic') {
      if (simHorizon === '+1W') {
        factor = 1.02;
        maxDrawdown = '-8.4%';
      } else if (simHorizon === '+1M') {
        factor = selectedThesis === 'cash_preservation' ? 1.01 : 1.16;
        maxDrawdown = '-7.2%';
      } else if (simHorizon === '+3M') {
        factor = selectedThesis === 'cash_preservation' ? 1.02 : 1.38;
        maxDrawdown = '-5.0%';
      } else {
        factor = 1.82;
        maxDrawdown = '-6.0%';
      }

      if (
        selectedThesis === 'accumulate_quality' ||
        selectedThesis === 'aggressive_beta'
      ) {
        verdict = 'Strong Rebound Window';
        commentary =
          'Deploying funds near peak panic captured steep multi-month rebound returns once liquidity stabilized.';
      } else {
        verdict = 'Missed Rebound';
        commentary =
          'Staying 100% in cash near panic lows locked in safety while missing the sharpest phase of the bounce.';
      }
    } else {
      factor = 1.08;
      maxDrawdown = '-3.0%';
      verdict = 'Steady Recovery';
      commentary =
        'During steady recovery phases, systematic domestic inflows supported broad earnings multiples.';
    }

    const returnPct = ((factor - 1) * 100).toFixed(1);

    return {
      returnPct: Number(returnPct) >= 0 ? `+${returnPct}%` : `${returnPct}%`,
      isPositive: Number(returnPct) >= 0,
      maxDrawdown,
      verdict,
      commentary,
    };
  };

  const simResult = computeSimulationResult();

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 pb-12 text-[#18181b]">
      {viewMode === 'selection' ? (
        <div className="space-y-6">
          {/* Page 1 Header */}
          <div className="border-b border-[#e4e1da] pb-5">
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#18181b]">
              Historical Market Replay
            </h1>
            <p className="text-sm sm:text-base text-[#44444a] mt-1.5 max-w-2xl leading-relaxed">
              Step through major Indian market shocks using only the notices,
              index levels, and headlines available on each date.
            </p>
          </div>

          {/* Selection Guidance Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white border border-[#e4e1da] shadow-sm">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] flex items-center justify-center text-[#1d4ed8] shrink-0">
                <Calendar size={17} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#18181b]">
                  Choose a Market Episode to Start
                </div>
                <div className="text-sm text-[#44444a]">
                  Select any card below to step through day-by-day market moves.
                </div>
              </div>
            </div>
            <span className="text-xs font-mono text-[#5e5d58] shrink-0">
              {HISTORICAL_EPISODES.length} Episodes Available
            </span>
          </div>

          {/* Episode Selection Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {HISTORICAL_EPISODES.map((ep) => (
              <div
                key={ep.id}
                onClick={() => handleSelectCrisis(ep.id)}
                className="group bg-white hover:border-[#1d4ed8] border border-[#e4e1da] rounded-2xl p-5 sm:p-6 transition-colors cursor-pointer flex flex-col justify-between shadow-sm space-y-5 min-w-0"
              >
                <div className="space-y-4 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#f3f1ec] text-[#44444a]">
                      {ep.timeRange}
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#b91c1c] bg-[#fee2e2] px-2.5 py-1 rounded">
                      {ep.totalDrawdown}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-[#18181b] group-hover:text-[#1d4ed8] transition-colors break-words">
                      {ep.name}
                    </h2>
                    <p className="text-sm text-[#44444a] mt-1.5 leading-relaxed break-words">
                      {ep.summary}
                    </p>
                  </div>

                  <div className="bg-[#faf9f6] p-3.5 rounded-xl border border-[#e4e1da] text-xs font-mono space-y-1.5">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-[#5e5d58]">Low point:</span>
                      <span className="text-[#18181b] font-semibold">
                        {ep.troughDate}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-[#5e5d58]">Recovery time:</span>
                      <span className="text-[#15803d] font-semibold">
                        {ep.recoveryDuration}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-[#5e5d58]">Snapshots:</span>
                      <span className="text-[#18181b]">
                        {ep.days.length} Trading Days
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="w-full min-h-[44px] rounded-lg bg-[#eff6ff] group-hover:bg-[#1d4ed8] text-[#1d4ed8] group-hover:text-white font-medium text-sm transition-colors flex items-center justify-center gap-1.5 border border-[#bfdbfe]"
                >
                  <span>Open Episode Replay</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Page 2 Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e4e1da] pb-4">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setViewMode('selection');
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 rounded-lg bg-white hover:bg-[#f3f1ec] border border-[#c9c5bc] text-sm font-medium text-[#18181b] transition-colors shrink-0"
              >
                <ArrowLeft size={15} />
                <span>All Episodes</span>
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base sm:text-lg font-semibold text-[#18181b] break-words">
                    {activeEpisode.name}
                  </h1>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#fee2e2] text-[#b91c1c] shrink-0">
                    {activeEpisode.totalDrawdown}
                  </span>
                </div>
                <div className="text-xs text-[#5e5d58] font-mono">
                  {activeEpisode.timeRange}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setHideFutureNotes(!hideFutureNotes)}
              className={`min-h-[44px] px-3.5 rounded-lg border text-xs font-medium inline-flex items-center gap-2 transition-colors self-start sm:self-center shrink-0 ${
                hideFutureNotes
                  ? 'bg-[#eff6ff] border-[#bfdbfe] text-[#1d4ed8]'
                  : 'bg-white border-[#c9c5bc] text-[#44444a]'
              }`}
            >
              <span>
                {hideFutureNotes ? 'Hindsight Notes Hidden' : 'Showing Hindsight Notes'}
              </span>
            </button>
          </div>

          {/* Playback Controls & Scrubber */}
          <div className="bg-white border border-[#e4e1da] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#e4e1da] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevDay}
                  disabled={currentDayIndex === 0}
                  className="min-h-[44px] px-3.5 rounded-lg bg-[#faf9f6] hover:bg-[#f3f1ec] disabled:opacity-40 border border-[#c9c5bc] text-sm font-medium text-[#18181b] inline-flex items-center gap-1"
                >
                  <ChevronLeft size={15} />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`min-h-[44px] px-5 rounded-lg font-medium text-sm inline-flex items-center gap-1.5 transition-colors ${
                    isPlaying
                      ? 'bg-[#b91c1c] text-white'
                      : 'bg-[#1d4ed8] text-white hover:bg-[#1e40af]'
                  }`}
                >
                  {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextDay}
                  disabled={currentDayIndex === totalDays - 1}
                  className="min-h-[44px] px-3.5 rounded-lg bg-[#faf9f6] hover:bg-[#f3f1ec] disabled:opacity-40 border border-[#c9c5bc] text-sm font-medium text-[#18181b] inline-flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>

                <div className="flex items-center gap-1 bg-[#f3f1ec] p-1 rounded-lg border border-[#e4e1da]">
                  {([1, 5, 20] as const).map((spd) => (
                    <button
                      type="button"
                      key={spd}
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`min-h-[36px] px-2.5 rounded-md text-xs font-mono ${
                        playbackSpeed === spd
                          ? 'bg-white text-[#18181b] font-semibold shadow-sm'
                          : 'text-[#5e5d58] hover:text-[#18181b]'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-[#18181b] bg-[#f3f1ec] px-3 py-1.5 rounded-lg">
                  Step {safeDayIndex + 1} of {totalDays} ·{' '}
                  <strong className="text-[#1d4ed8]">{activeDay.date}</strong>
                </span>
                <span className="text-xs font-mono px-2.5 py-1.5 rounded-lg bg-[#fef3c7] text-[#b45309] capitalize">
                  {activeDay.phase.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Responsive Day Pills (wraps neatly instead of awkward clipping) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {activeEpisode.days.map((day, idx) => {
                const isCurrent = idx === currentDayIndex;
                const isPast = idx < currentDayIndex;
                return (
                  <button
                    type="button"
                    key={day.date}
                    onClick={() => {
                      setCurrentDayIndex(idx);
                      setSimRevealed(false);
                    }}
                    className={`min-h-[36px] px-3 rounded-lg font-mono text-xs transition-colors border ${
                      isCurrent
                        ? 'bg-[#1d4ed8] text-white font-semibold border-[#1d4ed8]'
                        : isPast
                        ? 'bg-[#faf9f6] text-[#18181b] border-[#c9c5bc] hover:border-[#1d4ed8]'
                        : 'bg-white text-[#5e5d58] border-[#e4e1da] hover:text-[#18181b]'
                    }`}
                  >
                    {day.shortDate}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Synchronized Date View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-7 bg-white border border-[#e4e1da] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e1da] pb-3">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-semibold text-[#18181b] flex items-center gap-2">
                    <Activity size={18} className="text-[#1d4ed8] shrink-0" />
                    <span>Market Snapshot on {activeDay.date}</span>
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#5e5d58]">
                  NSE / BSE Archive
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#faf9f6] p-3 rounded-xl border border-[#e4e1da] min-w-0">
                  <div className="text-xs text-[#5e5d58]">Nifty 50</div>
                  <div className="text-lg font-semibold font-mono text-[#18181b] mt-0.5 tabular-nums">
                    {activeDay.indices.nifty50.level.toLocaleString()}
                  </div>
                  <div
                    className={`text-xs font-mono font-semibold tabular-nums ${
                      activeDay.indices.nifty50.change1D >= 0
                        ? 'text-[#15803d]'
                        : 'text-[#b91c1c]'
                    }`}
                  >
                    {activeDay.indices.nifty50.change1D >= 0 ? '+' : ''}
                    {activeDay.indices.nifty50.change1D}%
                  </div>
                </div>

                <div className="bg-[#faf9f6] p-3 rounded-xl border border-[#e4e1da] min-w-0">
                  <div className="text-xs text-[#5e5d58]">Sensex</div>
                  <div className="text-lg font-semibold font-mono text-[#18181b] mt-0.5 tabular-nums">
                    {activeDay.indices.sensex.level.toLocaleString()}
                  </div>
                  <div
                    className={`text-xs font-mono font-semibold tabular-nums ${
                      activeDay.indices.sensex.change1D >= 0
                        ? 'text-[#15803d]'
                        : 'text-[#b91c1c]'
                    }`}
                  >
                    {activeDay.indices.sensex.change1D >= 0 ? '+' : ''}
                    {activeDay.indices.sensex.change1D}%
                  </div>
                </div>

                <div className="bg-[#faf9f6] p-3 rounded-xl border border-[#e4e1da] min-w-0">
                  <div className="text-xs text-[#5e5d58]">Mood</div>
                  <div className="text-sm font-semibold text-[#b45309] mt-1 break-words">
                    {activeDay.sentiment}
                  </div>
                  <div className="text-xs text-[#5e5d58] font-mono">
                    P/E: {activeDay.indices.nifty50.pe}x
                  </div>
                </div>

                <div className="bg-[#faf9f6] p-3 rounded-xl border border-[#e4e1da] min-w-0">
                  <div className="text-xs text-[#5e5d58]">USD / INR</div>
                  <div className="text-base font-semibold font-mono text-[#18181b] mt-1 tabular-nums">
                    {activeDay.macro.usdInr}
                  </div>
                  <div className="text-xs text-[#5e5d58] font-mono">
                    10Y: {activeDay.macro.tenYearYield}
                  </div>
                </div>
              </div>

              {/* Trajectory Bars */}
              <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da] space-y-2">
                <div className="flex flex-wrap justify-between items-center gap-2 text-xs font-mono text-[#5e5d58]">
                  <span>Nifty Move Through {activeDay.date}</span>
                  <span className="text-[#b91c1c] font-semibold">
                    {(
                      ((activeDay.indices.nifty50.level -
                        activeEpisode.days[0].indices.nifty50.level) /
                        activeEpisode.days[0].indices.nifty50.level) *
                      100
                    ).toFixed(1)}
                    % vs Start
                  </span>
                </div>
                <div className="h-24 w-full flex items-end gap-1.5 pt-3">
                  {activeEpisode.days.map((d, i) => {
                    const isReached = i <= currentDayIndex;
                    const isCurrent = i === currentDayIndex;
                    const levels = activeEpisode.days.map(
                      (x) => x.indices.nifty50.level
                    );
                    const minLvl = Math.min(...levels);
                    const maxLvl = Math.max(...levels);
                    const range = maxLvl - minLvl || 1;
                    const heightPct = Math.max(
                      15,
                      Math.round(((d.indices.nifty50.level - minLvl) / range) * 85)
                    );

                    return (
                      <div
                        key={d.date}
                        className="flex-1 flex flex-col items-center h-full justify-end"
                      >
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t transition-colors ${
                            isCurrent
                              ? 'bg-[#1d4ed8]'
                              : isReached
                              ? 'bg-[#ef4444]/60'
                              : 'bg-[#e4e1da]'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-xs font-mono text-[#5e5d58] pt-1">
                  <span>{activeEpisode.days[0].shortDate}</span>
                  <span>
                    {activeEpisode.days[activeEpisode.days.length - 1].shortDate}
                  </span>
                </div>
              </div>

              {/* Day Briefing */}
              <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#e4e1da] space-y-2">
                <div className="text-xs font-mono font-semibold text-[#1d4ed8]">
                  Situation on {activeDay.date}
                </div>
                <h3 className="text-base font-semibold text-[#18181b]">
                  {activeDay.dayTitle}
                </h3>
                <p className="text-sm text-[#44444a] leading-relaxed">
                  {activeDay.whatWasKnown}
                </p>

                {!hideFutureNotes && (
                  <div className="text-sm text-[#44444a] bg-white p-3 rounded-lg border border-[#e4e1da] mt-2">
                    <strong className="text-[#b45309]">What people did not know yet: </strong>
                    {activeDay.whatWasUnknown}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: News & Macro */}
            <div className="lg:col-span-5 bg-white border border-[#e4e1da] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5 flex flex-col justify-between min-w-0">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e1da] pb-3">
                  <h2 className="text-base sm:text-lg font-semibold text-[#18181b] flex items-center gap-2">
                    <Zap size={17} className="text-[#b45309] shrink-0" />
                    <span>Headlines That Day</span>
                  </h2>
                  <span className="text-xs font-mono text-[#5e5d58]">
                    {activeDay.date}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {activeDay.tapeHeadlines.map((hl, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#faf9f6] border border-[#e4e1da] space-y-1"
                    >
                      <span className="text-xs font-mono font-medium text-[#b45309]">
                        {idx === 0 ? 'Lead Story' : 'Market Update'}
                      </span>
                      <p className="text-sm text-[#18181b] font-medium leading-relaxed break-words">
                        {hl}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <div className="text-sm font-semibold text-[#18181b] mb-2 flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-[#15803d]" />
                    <span>Macro Figures Public Then</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                    <div className="bg-[#faf9f6] p-3 rounded-lg border border-[#e4e1da]">
                      <span className="text-[#5e5d58] block">RBI Repo</span>
                      <span className="text-sm font-semibold text-[#18181b]">
                        {activeDay.macro.rbiRepo}
                      </span>
                    </div>
                    <div className="bg-[#faf9f6] p-3 rounded-lg border border-[#e4e1da]">
                      <span className="text-[#5e5d58] block">CPI Inflation</span>
                      <span className="text-sm font-semibold text-[#18181b]">
                        {activeDay.macro.cpi}
                      </span>
                    </div>
                    <div className="bg-[#faf9f6] p-3 rounded-lg border border-[#e4e1da]">
                      <span className="text-[#5e5d58] block">10Y Yield</span>
                      <span className="text-sm font-semibold text-[#18181b]">
                        {activeDay.macro.tenYearYield}
                      </span>
                    </div>
                    <div className="bg-[#faf9f6] p-3 rounded-lg border border-[#e4e1da]">
                      <span className="text-[#5e5d58] block">Brent Crude</span>
                      <span className="text-sm font-semibold text-[#18181b]">
                        {activeDay.macro.crudeOil}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#e4e1da] text-xs text-[#5e5d58]">
                Economic numbers shown above reflect dates already published by {activeDay.date}.
              </div>
            </div>
          </div>

          {/* Decision Simulator */}
          <div className="bg-white border border-[#e4e1da] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e1da] pb-3">
              <h2 className="text-base sm:text-lg font-semibold text-[#18181b]">
                Decision Test: What would you do on {activeDay.date}?
              </h2>
              <span className="text-sm text-[#5e5d58]">
                Pick a stance and inspect what followed
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  id: 'accumulate_quality' as const,
                  title: '1. Gradual Quality Buying',
                  desc: 'Add strong balance-sheet leaders like TCS, Reliance, and HDFC Bank in steps.',
                },
                {
                  id: 'cash_preservation' as const,
                  title: '2. Hold High Cash',
                  desc: 'Stay 75% in cash and short debt until credit stress settles.',
                },
                {
                  id: 'aggressive_beta' as const,
                  title: '3. Buy Cyclicals Aggressively',
                  desc: 'Allocate heavily to oversold banks and real estate for a fast rebound.',
                },
              ].map((opt) => {
                const selected = selectedThesis === opt.id;
                return (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => {
                      setSelectedThesis(opt.id);
                      setSimRevealed(false);
                    }}
                    className={`p-4 rounded-xl border text-left transition-colors space-y-1.5 min-h-[44px] ${
                      selected
                        ? 'bg-[#eff6ff] border-[#1d4ed8]'
                        : 'bg-[#faf9f6] border-[#e4e1da] hover:border-[#c9c5bc]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#18181b] flex items-center justify-between gap-2">
                      <span>{opt.title}</span>
                      {selected && (
                        <span className="text-[#1d4ed8] text-xs font-mono">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#44444a] leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#e4e1da]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#5e5d58] font-mono">
                  Horizon:
                </span>
                {(['+1W', '+1M', '+3M', '+6M', '+1Y'] as const).map((hz) => (
                  <button
                    type="button"
                    key={hz}
                    onClick={() => {
                      setSimHorizon(hz);
                      setSimRevealed(false);
                    }}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-mono transition-colors ${
                      simHorizon === hz
                        ? 'bg-[#18181b] text-white font-semibold'
                        : 'bg-[#f3f1ec] text-[#44444a] hover:text-[#18181b]'
                    }`}
                  >
                    {hz}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSimRevealed(true)}
                className="min-h-[44px] px-5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-medium text-sm transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Award size={15} />
                <span>Show Historical Outcome</span>
              </button>
            </div>

            {simRevealed && (
              <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#1d4ed8]/40 mt-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono text-[#1d4ed8] font-semibold">
                    Result {simHorizon} after {activeDay.date}
                  </div>
                  <span
                    className={`text-base font-mono font-semibold ${
                      simResult.isPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
                    }`}
                  >
                    {simResult.returnPct}
                  </span>
                </div>
                <p className="text-sm text-[#18181b] leading-relaxed">
                  <strong>{simResult.verdict}: </strong>
                  <span className="text-[#44444a]">{simResult.commentary}</span>
                </p>
                <div className="text-xs font-mono text-[#5e5d58]">
                  Interim drawdown experienced:{' '}
                  <span className="text-[#b91c1c] font-semibold">
                    {simResult.maxDrawdown}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
