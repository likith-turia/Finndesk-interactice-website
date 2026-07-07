'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field } from '@/components/form-field';
import { useDirectoryStore } from '@/store/directory-store';
import type { Entity } from '@/data/entities';
import type { Credential, CredentialType, SyncFrequencyDays } from '@/data/credentials';
import type { User } from '@/data/users';
import { toast } from 'sonner';

const STEPS = ['entity', 'gstin', 'pan', 'tan', 'invite', 'done'] as const;
type Step = (typeof STEPS)[number];
const STEP_LABELS: Record<Step, string> = {
  entity: 'Entity',
  gstin: 'GSTIN',
  pan: 'PAN',
  tan: 'TAN',
  invite: 'Invite team',
  done: 'Done',
};

const SYNC_OPTIONS: SyncFrequencyDays[] = [1, 3, 5, 10, 15, 20];

const STATE_CODES: Record<string, string> = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh',
  '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '19': 'West Bengal', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh',
  '24': 'Gujarat', '27': 'Maharashtra', '29': 'Karnataka', '32': 'Kerala', '33': 'Tamil Nadu',
  '36': 'Telangana', '37': 'Andhra Pradesh',
};

function stateFromGstin(gstin: string): { state: string; stateCode: string } | null {
  const code = gstin.slice(0, 2);
  const state = STATE_CODES[code];
  return state ? { state, stateCode: code } : null;
}

type GstinDraft = { id: string; gstin: string; state: string; stateCode: string; username: string; password: string; syncFrequencyDays: SyncFrequencyDays };
type CredDraft = { identifierValue: string; username: string; password: string; syncFrequencyDays: SyncFrequencyDays };

// ─── Step rail item (desktop vertical) ──────────────────────────────────────
function StepRailItem({
  label,
  index,
  status,
  isLast,
}: {
  label: string;
  index: number;
  status: 'active' | 'done' | 'skipped' | 'pending';
  isLast: boolean;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div
          aria-label={`Step ${index + 1}: ${label} — ${status}`}
          className={cn(
            'w-[22px] h-[22px] rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0 border transition-all duration-150',
            status === 'active' && 'bg-cobalt-soft border-cobalt text-cobalt',
            status === 'done' && 'bg-cobalt border-cobalt text-white',
            status === 'skipped' && 'bg-due-soon-soft border-due-soon text-due-soon',
            status === 'pending' && 'bg-card border-hairline-strong text-quaternary',
          )}
        >
          {status === 'done' ? (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            index + 1
          )}
        </div>
        {!isLast && (
          <div
            className={cn('w-px my-1.5 transition-colors duration-300', status === 'done' ? 'bg-cobalt' : 'bg-hairline')}
            style={{ height: '28px' }}
          />
        )}
      </div>
      <div className={cn('pt-0.5', !isLast && 'pb-7')}>
        <span
          className={cn(
            'text-[13px] font-medium leading-none',
            status === 'active' && 'text-primary',
            status === 'done' && 'text-secondary',
            (status === 'skipped' || status === 'pending') && 'text-tertiary',
          )}
        >
          {label}
        </span>
        {status === 'skipped' && (
          <span className="ml-2 text-[9px] font-semibold uppercase tracking-wide bg-due-soon-soft text-due-soon px-1.5 py-0.5 rounded">
            Skipped
          </span>
        )}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const addEntity = useDirectoryStore((s) => s.addEntity);
  const addCredentials = useDirectoryStore((s) => s.addCredentials);
  const inviteUser = useDirectoryStore((s) => s.inviteUser);

  const [stepIndex, setStepIndex] = React.useState(0);
  const step = STEPS[stepIndex];

  // ─── Entity draft ────────────────────────────────────────────────────────
  const [entity, setEntity] = React.useState({
    legalName: '',
    cin: '',
    entityType: 'Private Limited' as Entity['entityType'],
    addressCity: '',
    pan: '',
    tan: '',
  });
  const [entityDone, setEntityDone] = React.useState(false);

  React.useEffect(() => {
    const draft = sessionStorage.getItem('finndesk-signup-draft');
    if (draft) {
      const parsed = JSON.parse(draft);
      setEntity((e) => ({ ...e, legalName: parsed.companyName ?? '' }));
    }
  }, []);

  // ─── Credential drafts ───────────────────────────────────────────────────
  // emptyGstin uses a counter instead of Math.random() to avoid SSR/hydration mismatch
  const gstinCounter = React.useRef(0);
  const emptyGstin = React.useCallback((): GstinDraft => ({
    id: `draft_${++gstinCounter.current}`,
    gstin: '', state: '', stateCode: '', username: '', password: '', syncFrequencyDays: 3,
  }), []);
  const [gstins, setGstins] = React.useState<GstinDraft[]>(() => [{
    id: 'draft_0',
    gstin: '', state: '', stateCode: '', username: '', password: '', syncFrequencyDays: 3,
  }]);
  const [gstinTab, setGstinTab] = React.useState<'manual' | 'bulk'>('manual');
  const [bulkPreview, setBulkPreview] = React.useState<GstinDraft[] | null>(null);

  const [pan, setPan] = React.useState<CredDraft>({ identifierValue: '', username: '', password: '', syncFrequencyDays: 3 });
  const [panDone, setPanDone] = React.useState(false);
  const [tan, setTan] = React.useState<CredDraft>({ identifierValue: '', username: '', password: '', syncFrequencyDays: 3 });
  const [tanDone, setTanDone] = React.useState(false);

  // ─── Invite drafts ───────────────────────────────────────────────────────
  const [invites, setInvites] = React.useState<Array<{ email: string; permissionRole: User['permissionRole'] }>>([]);
  const [inviteEmail, setInviteEmail] = React.useState('');

  const validGstins = gstins.filter((g) => g.gstin.length === 15);
  const credentialsDoneCount = (validGstins.length > 0 ? 1 : 0) + (panDone ? 1 : 0) + (tanDone ? 1 : 0);

  // ─── Rail status helper ──────────────────────────────────────────────────
  const stepDoneMap: Partial<Record<Step, boolean>> = {
    entity: entityDone,
    gstin: validGstins.length > 0,
    pan: panDone,
    tan: tanDone,
    invite: invites.length > 0,
  };
  function railStatus(s: Step, i: number): 'active' | 'done' | 'skipped' | 'pending' {
    if (i === stepIndex) return 'active';
    if (i < stepIndex) return stepDoneMap[s] ? 'done' : 'skipped';
    return 'pending';
  }

  // ─── Navigation ─────────────────────────────────────────────────────────
  function goNext() { setStepIndex((i) => Math.min(i + 1, STEPS.length - 1)); }
  function goBack() { setStepIndex((i) => Math.max(i - 1, 0)); }

  // ─── Handlers (all logic unchanged) ─────────────────────────────────────
  function handleEntityContinue() {
    if (!entity.legalName.trim()) {
      toast.error('Enter an entity name to continue, or skip this step.');
      return;
    }
    const newEntity: Entity = {
      id: `ent_${Date.now()}`,
      legalName: entity.legalName.trim(),
      displayName: entity.legalName.trim().split(' ').slice(0, 2).join(' '),
      cin: entity.cin.trim() || '—',
      pan: entity.pan.trim() || '—',
      tan: entity.tan.trim() || '—',
      gstins: [],
      incorporationDate: new Date().toISOString().slice(0, 10),
      fiscalYearEnd: 'March',
      entityType: entity.entityType,
      addressCity: entity.addressCity.trim() || '—',
      logoInitials: entity.legalName.trim().slice(0, 2).toUpperCase(),
      status: 'Active',
    };
    addEntity(newEntity);
    setEntityDone(true);
    toast.success('Entity added', { description: newEntity.displayName });
    goNext();
  }

  function updateGstin(id: string, field: keyof GstinDraft, value: string | number) {
    setGstins((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const updated = { ...g, [field]: value };
        if (field === 'gstin') {
          const lookup = stateFromGstin(value as string);
          updated.state = lookup?.state ?? '';
          updated.stateCode = lookup?.stateCode ?? '';
        }
        return updated;
      })
    );
  }

  function addGstinCard() {
    setGstins((prev) => [...prev, emptyGstin()]);
  }

  function downloadTemplate() {
    const csv = 'gstin,pan,tan\n27AAPFU0939F1ZV,AAPFU0939F,MUMA24681B\n';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finndesk-bulk-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleBulkFileSelected() {
    setBulkPreview([
      { id: 'bulk_1', gstin: '07AABCU9603R1ZV', state: 'Delhi', stateCode: '07', username: '', password: '', syncFrequencyDays: 3 },
      { id: 'bulk_2', gstin: '29AAKCS7666H1Z2', state: 'Karnataka', stateCode: '29', username: '', password: '', syncFrequencyDays: 3 },
    ]);
  }

  function confirmBulkPreview() {
    if (!bulkPreview) return;
    setGstins((prev) => [...prev, ...bulkPreview]);
    setBulkPreview(null);
    setGstinTab('manual');
    toast.success(`${bulkPreview.length} GSTINs imported from template`);
  }

  function handleGstinContinue() {
    if (validGstins.length > 0 && entityDone) {
      const creds: Credential[] = validGstins.map((g, i) => ({
        id: `cred_new_gstin_${i}_${Date.now()}`,
        entityId: 'pending',
        type: 'GSTIN' as CredentialType,
        identifierValue: g.gstin,
        username: g.username || '—',
        password: g.password || '—',
        syncFrequencyDays: g.syncFrequencyDays,
        status: 'Active',
        lastSyncedAt: new Date().toISOString(),
      }));
      addCredentials(creds);
    }
    goNext();
  }

  function handlePanContinue() {
    if (pan.identifierValue.trim()) {
      addCredentials([{
        id: `cred_new_pan_${Date.now()}`,
        entityId: 'pending',
        type: 'PAN',
        identifierValue: pan.identifierValue.trim(),
        username: pan.username || '—',
        password: pan.password || '—',
        syncFrequencyDays: pan.syncFrequencyDays,
        status: 'Active',
        lastSyncedAt: new Date().toISOString(),
      }]);
      setPanDone(true);
    }
    goNext();
  }

  function handleTanContinue() {
    if (tan.identifierValue.trim()) {
      addCredentials([{
        id: `cred_new_tan_${Date.now()}`,
        entityId: 'pending',
        type: 'TAN',
        identifierValue: tan.identifierValue.trim(),
        username: tan.username || '—',
        password: tan.password || '—',
        syncFrequencyDays: tan.syncFrequencyDays,
        status: 'Active',
        lastSyncedAt: new Date().toISOString(),
      }]);
      setTanDone(true);
    }
    goNext();
  }

  function addInviteDraft() {
    if (!inviteEmail.trim() || !/^\S+@\S+\.\S+$/.test(inviteEmail)) {
      toast.error('Enter a valid email to invite.');
      return;
    }
    setInvites((prev) => [...prev, { email: inviteEmail.trim(), permissionRole: 'Member' }]);
    setInviteEmail('');
  }

  function handleInviteContinue() {
    invites.forEach((inv, i) => {
      const user: User = {
        id: `usr_invited_${Date.now()}_${i}`,
        name: inv.email.split('@')[0],
        shortName: inv.email.split('@')[0],
        email: inv.email,
        role: 'Accountant',
        permissionRole: inv.permissionRole,
        capTableEsopAccess: false,
        avatarInitials: inv.email.slice(0, 2).toUpperCase(),
        avatarColor: 'var(--color-filed)',
      };
      inviteUser(user);
    });
    if (invites.length > 0) toast.success(`${invites.length} teammate${invites.length > 1 ? 's' : ''} invited`);
    goNext();
  }

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center px-4 py-10">

      {/* Logo row */}
      <div className="w-full max-w-[900px] mb-6 flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-cobalt flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[12px] font-semibold font-mono leading-none">F</span>
        </div>
        <span className="text-[15px] font-semibold text-primary tracking-[-0.012em]">Finndesk</span>
      </div>

      {step !== 'done' ? (
        /* ── Split-panel wizard ── */
        <div className="w-full max-w-[900px] bg-card border border-hairline rounded-lg overflow-hidden lg:grid lg:grid-cols-[220px_1fr]">

          {/* Left rail */}
          <div className="border-b border-hairline lg:border-b-0 lg:border-r border-hairline bg-canvas">

            {/* Desktop: vertical step rail */}
            <div className="hidden lg:flex flex-col h-full px-5 py-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-tertiary mb-1">
                Setup
              </p>
              <p className="text-[12px] text-tertiary mb-7 leading-relaxed">
                Skip any step and finish later from Settings.
              </p>
              <div className="flex-1">
                {STEPS.slice(0, 5).map((s, i) => (
                  <StepRailItem
                    key={s}
                    label={STEP_LABELS[s]}
                    index={i}
                    status={railStatus(s, i)}
                    isLast={i === 4}
                  />
                ))}
              </div>
              {/* Progress nudge */}
              <div className="pt-5 border-t border-hairline mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] text-tertiary">Credentials added</span>
                  <span className="text-[11px] font-mono text-secondary">{credentialsDoneCount} / 3</span>
                </div>
                <div className="h-1 bg-hairline rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cobalt rounded-full transition-all duration-500"
                    style={{ width: `${(credentialsDoneCount / 3) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Mobile/tablet: horizontal scrollable step strip */}
            <div className="flex lg:hidden items-center gap-4 px-5 py-4 overflow-x-auto scrollbar-none">
              {STEPS.slice(0, 5).map((s, i) => {
                const status = railStatus(s, i);
                return (
                  <div key={s} className="flex flex-col items-center gap-1 flex-shrink-0">
                    <div
                      className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold border',
                        status === 'active' && 'bg-cobalt-soft border-cobalt text-cobalt',
                        status === 'done' && 'bg-cobalt border-cobalt text-white',
                        status === 'skipped' && 'bg-due-soon-soft border-due-soon text-due-soon',
                        status === 'pending' && 'bg-card border-hairline-strong text-quaternary',
                      )}
                    >
                      {status === 'done' ? (
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : i + 1}
                    </div>
                    <span className={cn(
                      'text-[10px] whitespace-nowrap',
                      status === 'active' ? 'text-primary font-medium' : 'text-tertiary',
                    )}>
                      {STEP_LABELS[s]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right panel */}
          <div className="px-6 py-7 lg:px-8 flex flex-col" style={{ minHeight: '520px' }}>
            <div className="flex-1">

              {/* ── ENTITY ── */}
              {step === 'entity' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-[18px] font-medium text-primary tracking-[-0.008em]">Add your entity</h1>
                    <p className="text-[13px] text-tertiary mt-1">The company Finndesk will track compliance for.</p>
                  </div>
                  <Field label="Legal name" required>
                    <Input
                      placeholder="Ashira Foods Private Limited"
                      value={entity.legalName}
                      onChange={(e) => setEntity({ ...entity, legalName: e.target.value })}
                    />
                  </Field>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="CIN" helperText="Optional for LLPs">
                      <Input
                        className="font-mono"
                        placeholder="U15100MH2021PTC361294"
                        value={entity.cin}
                        onChange={(e) => setEntity({ ...entity, cin: e.target.value })}
                      />
                    </Field>
                    <Field label="Entity type">
                      <Select
                        value={entity.entityType}
                        onValueChange={(v) => setEntity({ ...entity, entityType: v as Entity['entityType'] })}
                      >
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Private Limited">Private Limited</SelectItem>
                          <SelectItem value="LLP">LLP</SelectItem>
                          <SelectItem value="Public Limited">Public Limited</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="PAN">
                      <Input
                        className="font-mono"
                        placeholder="AAPFU0939F"
                        value={entity.pan}
                        onChange={(e) => setEntity({ ...entity, pan: e.target.value.toUpperCase() })}
                      />
                    </Field>
                    <Field label="Registered city">
                      <Input
                        placeholder="Mumbai"
                        value={entity.addressCity}
                        onChange={(e) => setEntity({ ...entity, addressCity: e.target.value })}
                      />
                    </Field>
                  </div>
                </div>
              )}

              {/* ── GSTIN ── */}
              {step === 'gstin' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-[18px] font-medium text-primary tracking-[-0.008em]">Add GSTIN(s)</h1>
                    <p className="text-[13px] text-tertiary mt-1">Unlimited GSTINs per entity. Add manually or import a template.</p>
                  </div>

                  {/* Tab toggle */}
                  <div className="flex items-center gap-1 border-b border-hairline">
                    {(['manual', 'bulk'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setGstinTab(tab)}
                        className={cn(
                          'h-9 px-3 text-[13px] font-medium border-b-2 -mb-px transition-colors',
                          gstinTab === tab ? 'text-primary border-cobalt' : 'text-tertiary border-transparent hover:text-secondary'
                        )}
                      >
                        {tab === 'manual' ? 'Manual entry' : 'Bulk upload'}
                      </button>
                    ))}
                  </div>

                  {gstinTab === 'manual' ? (
                    <div className="space-y-3">
                      {gstins.map((g, idx) => (
                        <div key={g.id} className="border border-hairline rounded-lg p-4 space-y-3 bg-canvas">
                          {/* Card header */}
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
                              GSTIN {idx + 1}
                            </span>
                            {idx > 0 && (
                              <button
                                onClick={() => setGstins((prev) => prev.filter((x) => x.id !== g.id))}
                                className="text-[12px] text-tertiary hover:text-overdue"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          {/* Fields */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field label="GSTIN" required>
                              <div className="relative">
                                <Input
                                  className="font-mono"
                                  placeholder="27AAPFU0939F1ZV"
                                  value={g.gstin}
                                  onChange={(e) => updateGstin(g.id, 'gstin', e.target.value.toUpperCase())}
                                  maxLength={15}
                                />
                                {g.state && (
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-tertiary pointer-events-none">
                                    {g.state}
                                  </span>
                                )}
                              </div>
                            </Field>
                            <Field label="Sync frequency">
                              <Select
                                value={String(g.syncFrequencyDays)}
                                onValueChange={(v) => updateGstin(g.id, 'syncFrequencyDays', Number(v))}
                              >
                                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {SYNC_OPTIONS.map((d) => (
                                    <SelectItem key={d} value={String(d)}>Every {d} day{d > 1 ? 's' : ''}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </Field>
                            <Field label="Portal username">
                              <Input
                                placeholder="GST portal user ID"
                                value={g.username}
                                onChange={(e) => updateGstin(g.id, 'username', e.target.value)}
                              />
                            </Field>
                            <Field label="Portal password">
                              <Input
                                type="password"
                                placeholder="••••••••"
                                value={g.password}
                                onChange={(e) => updateGstin(g.id, 'password', e.target.value)}
                              />
                            </Field>
                          </div>
                        </div>
                      ))}

                      <Button type="button" variant="ghost" size="sm" onClick={addGstinCard}>
                        + Add another GSTIN
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between bg-subtle rounded-md px-3 py-2.5">
                        <span className="text-[13px] text-secondary">Download the sample template, fill it offline, then upload here.</span>
                        <Button type="button" variant="ghost" size="sm" onClick={downloadTemplate}>
                          Download template
                        </Button>
                      </div>
                      <label className="flex items-center justify-center h-20 rounded-md border border-dashed border-hairline-strong text-[13px] text-tertiary cursor-pointer hover:bg-subtle transition-colors">
                        <input type="file" accept=".csv,.xlsx" className="hidden" onChange={handleBulkFileSelected} />
                        Click to upload filled template (.csv / .xlsx)
                      </label>
                      {bulkPreview && (
                        <div className="border border-hairline rounded-lg overflow-hidden">
                          <div className="grid grid-cols-2 bg-subtle px-3 py-2 table-header">
                            <div>GSTIN</div><div>State</div>
                          </div>
                          {bulkPreview.map((row) => (
                            <div key={row.id} className="grid grid-cols-2 px-3 py-2 text-[13px] border-t border-hairline">
                              <div className="font-mono text-secondary">{row.gstin}</div>
                              <div className="text-secondary">{row.state}</div>
                            </div>
                          ))}
                          <div className="px-3 py-2 border-t border-hairline">
                            <Button type="button" size="sm" onClick={confirmBulkPreview}>Confirm import</Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ── PAN ── */}
              {step === 'pan' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-[18px] font-medium text-primary tracking-[-0.008em]">Add PAN</h1>
                    <p className="text-[13px] text-tertiary mt-1">One PAN per entity — drives Income Tax filings and Notice tracking.</p>
                  </div>
                  <Field label="PAN">
                    <Input
                      className="font-mono"
                      placeholder="AAPFU0939F"
                      value={pan.identifierValue}
                      onChange={(e) => setPan({ ...pan, identifierValue: e.target.value.toUpperCase() })}
                      maxLength={10}
                    />
                  </Field>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Portal username">
                      <Input
                        placeholder="e-filing portal user ID"
                        value={pan.username}
                        onChange={(e) => setPan({ ...pan, username: e.target.value })}
                      />
                    </Field>
                    <Field label="Portal password">
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={pan.password}
                        onChange={(e) => setPan({ ...pan, password: e.target.value })}
                      />
                    </Field>
                    <Field label="Sync frequency">
                      <Select
                        value={String(pan.syncFrequencyDays)}
                        onValueChange={(v) => setPan({ ...pan, syncFrequencyDays: Number(v) as SyncFrequencyDays })}
                      >
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {SYNC_OPTIONS.map((d) => (
                            <SelectItem key={d} value={String(d)}>Every {d} day{d > 1 ? 's' : ''}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                </div>
              )}

              {/* ── TAN ── */}
              {step === 'tan' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-[18px] font-medium text-primary tracking-[-0.008em]">Add TAN</h1>
                    <p className="text-[13px] text-tertiary mt-1">One TAN per entity — drives TDS filings and Notice tracking.</p>
                  </div>
                  <Field label="TAN">
                    <Input
                      className="font-mono"
                      placeholder="MUMA24681B"
                      value={tan.identifierValue}
                      onChange={(e) => setTan({ ...tan, identifierValue: e.target.value.toUpperCase() })}
                      maxLength={10}
                    />
                  </Field>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Portal username">
                      <Input
                        placeholder="TRACES user ID"
                        value={tan.username}
                        onChange={(e) => setTan({ ...tan, username: e.target.value })}
                      />
                    </Field>
                    <Field label="Portal password">
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={tan.password}
                        onChange={(e) => setTan({ ...tan, password: e.target.value })}
                      />
                    </Field>
                    <Field label="Sync frequency">
                      <Select
                        value={String(tan.syncFrequencyDays)}
                        onValueChange={(v) => setTan({ ...tan, syncFrequencyDays: Number(v) as SyncFrequencyDays })}
                      >
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {SYNC_OPTIONS.map((d) => (
                            <SelectItem key={d} value={String(d)}>Every {d} day{d > 1 ? 's' : ''}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                </div>
              )}

              {/* ── INVITE ── */}
              {step === 'invite' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-[18px] font-medium text-primary tracking-[-0.008em]">Invite your team</h1>
                    <p className="text-[13px] text-tertiary mt-1">They'll start as Members — roles can be changed later in User Management.</p>
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Field label="Email">
                        <Input
                          type="email"
                          placeholder="teammate@company.in"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                        />
                      </Field>
                    </div>
                    <Button type="button" variant="secondary" onClick={addInviteDraft}>
                      Invite
                    </Button>
                  </div>
                  {invites.length > 0 && (
                    <div className="space-y-2">
                      {invites.map((inv, i) => (
                        <div key={inv.email} className="flex items-center justify-between bg-subtle rounded-md px-3 py-2">
                          <span className="text-[13px] text-primary">{inv.email}</span>
                          <button
                            onClick={() => setInvites((prev) => prev.filter((_, idx) => idx !== i))}
                            className="text-[12px] text-tertiary hover:text-overdue"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-[12px] text-tertiary">
                    Admins see everything including Settings and credentials. Members see Filings, Notices, Tasks, DSC, and Licenses by default. Cap Table &amp; ESOP access is toggled per person.
                  </p>
                </div>
              )}

            </div>

            {/* Step footer — always at bottom of right panel */}
            <div className="pt-6 mt-6 border-t border-hairline">
              <StepFooter
                onBack={stepIndex > 0 ? goBack : undefined}
                onSkip={goNext}
                onContinue={
                  step === 'entity' ? handleEntityContinue
                  : step === 'gstin' ? handleGstinContinue
                  : step === 'pan' ? handlePanContinue
                  : step === 'tan' ? handleTanContinue
                  : handleInviteContinue
                }
                continueLabel={step === 'invite' ? 'Finish setup' : 'Save & continue'}
              />
            </div>
          </div>
        </div>

      ) : (
        /* ── Done screen ── */
        <div className="w-full max-w-[440px] bg-card border border-hairline rounded-lg px-8 py-10 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-filed-soft mb-5">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M5 11l4 4 8-8" stroke="var(--color-filed)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-[20px] font-medium text-primary tracking-[-0.012em] mb-2">You&apos;re all set</h1>
          <p className="text-[13px] text-secondary mb-2">
            <span className="font-mono text-primary font-medium">{credentialsDoneCount}</span> of 3 credentials added.
          </p>
          <p className="text-[13px] text-tertiary mb-8">
            Anything you skipped can be finished anytime from Settings.
          </p>
          <Button onClick={() => router.push('/compliance')} className="w-full max-w-[220px]">
            Go to dashboard
          </Button>
        </div>
      )}

    </div>
  );
}

function StepFooter({
  onBack,
  onSkip,
  onContinue,
  continueLabel = 'Save & continue',
}: {
  onBack?: () => void;
  onSkip: () => void;
  onContinue: () => void;
  continueLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        {onBack && (
          <Button type="button" variant="ghost" size="sm" onClick={onBack}>
            Back
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onSkip}>
          Skip for now
        </Button>
        <Button type="button" size="sm" onClick={onContinue}>
          {continueLabel}
        </Button>
      </div>
    </div>
  );
}
