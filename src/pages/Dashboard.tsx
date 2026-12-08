import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  History,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserRound,
  UserX,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import type {
  AdminAction,
  AppRole,
  EnquiryStatus,
  ManagedAccount,
  WholesaleEnquiry,
} from '../types';

interface AuditLogEntry {
  id: number;
  actor_email: string;
  target_user_ref: string | null;
  target_email: string;
  action: AdminAction;
  previous_role: AppRole;
  new_role: AppRole;
  created_at: string;
}

const ENQUIRY_STATUS_OPTIONS: EnquiryStatus[] = [
  'Pending',
  'Reviewed',
  'Processing',
  'Completed',
];

function formatRoleLabel(role: AppRole): string {
  if (role === 'owner') return 'Owner';
  if (role === 'admin') return 'Admin';
  return 'Customer';
}

function formatAdminStatusLabel(status: string): string {
  if (status === 'approved') return 'Approved';
  if (status === 'pending') return 'Pending Approval';
  if (status === 'revoked') return 'Revoked';
  return 'Standard';
}

export function Dashboard() {
  const {
    user,
    profile,
    role,
    adminStatus,
    isOwner,
    isAdmin,
    isStaff,
    signOut,
  } = useAuth();

  const [enquiries, setEnquiries] = useState<WholesaleEnquiry[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(true);
  const [enquiriesError, setEnquiriesError] = useState('');
  const [updatingEnquiryId, setUpdatingEnquiryId] = useState<string | null>(
    null
  );

  const [accounts, setAccounts] = useState<ManagedAccount[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [ownerLoading, setOwnerLoading] = useState(false);
  const [ownerError, setOwnerError] = useState('');
  const [ownerActionMessage, setOwnerActionMessage] = useState('');
  const [managingUserId, setManagingUserId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const fetchEnquiries = useCallback(async () => {
    if (!user) {
      setEnquiries([]);
      setEnquiriesLoading(false);
      return;
    }

    setEnquiriesLoading(true);
    setEnquiriesError('');

    try {
      const { data, error } = await supabase
        .from('enquiries')
        .select(
          'id, user_id, full_name, company_name, email, phone, product_name, message, status, created_at, updated_at'
        )
        .order('created_at', { ascending: false });

      if (error) {
        setEnquiriesError(error.message);
        setEnquiries([]);
        return;
      }

      setEnquiries((data ?? []) as WholesaleEnquiry[]);
    } catch {
      setEnquiriesError('Unable to load enquiries right now. Please retry.');
      setEnquiries([]);
    } finally {
      setEnquiriesLoading(false);
    }
  }, [user]);

  const fetchOwnerManagementData = useCallback(async () => {
    if (!isOwner) {
      setAccounts([]);
      setAuditLogs([]);
      setOwnerLoading(false);
      return;
    }

    setOwnerLoading(true);
    setOwnerError('');

    try {
      const [accountsResult, auditResult] = await Promise.all([
        supabase.rpc('owner_list_accounts'),
        supabase
          .from('admin_audit_logs')
          .select(
            'id, actor_email, target_user_ref, target_email, action, previous_role, new_role, created_at'
          )
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      if (accountsResult.error) {
        setOwnerError(accountsResult.error.message);
        setAccounts([]);
      } else {
        setAccounts((accountsResult.data ?? []) as ManagedAccount[]);
      }

      if (!auditResult.error && auditResult.data) {
        setAuditLogs(auditResult.data as AuditLogEntry[]);
      }
    } catch {
      setOwnerError(
        'Unable to load owner admin management data right now. Please retry.'
      );
    } finally {
      setOwnerLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    void fetchEnquiries();
  }, [fetchEnquiries]);

  useEffect(() => {
    if (isOwner) {
      void fetchOwnerManagementData();
    } else {
      setAccounts([]);
      setAuditLogs([]);
    }
  }, [fetchOwnerManagementData, isOwner]);

  const handleUpdateEnquiryStatus = async (
    enquiryId: string,
    nextStatus: EnquiryStatus
  ) => {
    if (!isStaff || updatingEnquiryId) {
      return;
    }

    setUpdatingEnquiryId(enquiryId);
    setEnquiriesError('');

    try {
      const { error } = await supabase
        .from('enquiries')
        .update({ status: nextStatus })
        .eq('id', enquiryId);

      if (error) {
        setEnquiriesError(error.message);
        return;
      }

      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === enquiryId ? { ...item, status: nextStatus } : item
        )
      );
    } catch {
      setEnquiriesError('Unable to update enquiry status right now.');
    } finally {
      setUpdatingEnquiryId(null);
    }
  };

  const handleManageAdminRole = async (
    targetUserId: string,
    action: AdminAction
  ) => {
    if (!isOwner || managingUserId) {
      return;
    }

    setManagingUserId(targetUserId);
    setOwnerError('');
    setOwnerActionMessage('');

    try {
      const { error } = await supabase.rpc('owner_manage_admin_role', {
        p_target_user_id: targetUserId,
        p_action: action,
      });

      if (error) {
        setOwnerError(error.message);
        return;
      }

      const actionLabel =
        action === 'revoke'
          ? 'revoked'
          : action === 'approve'
            ? 'approved as Admin'
            : 'promoted to Admin';
      setOwnerActionMessage(`Account permissions updated (${actionLabel}).`);
      await fetchOwnerManagementData();
    } catch {
      setOwnerError('Unable to update account permissions right now.');
    } finally {
      setManagingUserId(null);
    }
  };

  const handleLogout = async () => {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    try {
      await signOut();
      window.history.pushState({}, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } finally {
      setSigningOut(false);
    }
  };

  const pendingCount = useMemo(
    () => enquiries.filter((enquiry) => enquiry.status === 'Pending').length,
    [enquiries]
  );

  const completedCount = useMemo(
    () => enquiries.filter((enquiry) => enquiry.status === 'Completed').length,
    [enquiries]
  );

  const portalLabel = isOwner
    ? 'Owner Portal'
    : isAdmin
      ? 'Admin Portal'
      : 'Customer Portal';

  const displayedEnquiries = isStaff ? enquiries : enquiries.slice(0, 10);

  return (
    <main className="min-h-screen bg-abss-surface text-abss-text">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header
        className="
          sticky
          top-0
          z-30
          h-[72px]
          border-b
          border-abss-dark/15
          bg-[#ddd9ce]/95
          backdrop-blur-xl
        "
      >
        <div className="page-width h-full flex items-center justify-between">
          {/* LOGO */}

          <a href="/" className="flex items-center">
            <div>
              <div
                className="
                  text-[18px]
                  font-bold
                  tracking-[0.16em]
                  text-abss-text
                "
              >
                ABSS GLOBAL
              </div>

              <div
                className="
                  text-xs
                  font-sans font-semibold
                  tracking-[0.28em]
                  text-[#555b56]
                "
              >
                CORPORATION
              </div>
            </div>
          </a>

          {/* RIGHT */}

          <div className="flex items-center gap-5">
            <a
              href="/"
              className="
                hidden
                sm:inline-flex
                items-center
                gap-2
                text-xs
                font-sans font-semibold
                uppercase
                tracking-[0.12em]
                text-[#555b56]
                hover:text-abss-amber
                transition-colors
              "
            >
              <ArrowLeft size={13} />
              Back to website
            </a>

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="
                inline-flex
                items-center
                gap-2
                text-xs
                font-sans font-semibold
                uppercase
                tracking-[0.12em]
                text-[#555b56]
                hover:text-abss-amber
                transition-colors
                disabled:opacity-60
              "
            >
              {signingOut ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <LogOut size={13} />
              )}
              <span>{signingOut ? 'Signing out…' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <section className="py-10 md:py-14">
        <div className="page-width">
          {/* =================================================
              INTRO
          ================================================= */}

          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div
                className="
                  inline-flex
                  items-center
                  gap-3
                  mb-4
                  text-abss-amber
                  font-sans font-semibold
                  text-xs
                  uppercase
                  tracking-[0.18em]
                "
              >
                <span className="w-7 h-px bg-[#b18b45]" />
                {portalLabel}
                <span className="w-7 h-px bg-[#b18b45]" />
              </div>

              <h1
                className="
                  font-serif
                  text-[36px]
                  md:text-[46px]
                  font-normal
                  tracking-[-0.01em]
                  leading-[1.12]
                  text-abss-text
                "
              >
                Your business{' '}
                <span className="text-abss-amber">dashboard.</span>
              </h1>

              <p
                className="
                  mt-4
                  max-w-[580px]
                  text-[13px]
                  leading-6
                  text-[#626862]
                "
              >
                {isOwner
                  ? 'Manage wholesale enquiries, review customer activity and control Admin account permissions for ABSS Global Corporation.'
                  : isAdmin
                    ? 'Review and update incoming wholesale enquiries across ABSS Global Corporation.'
                    : 'Manage your wholesale enquiries and keep track of your current requests with ABSS Global Corporation.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                void fetchEnquiries();
                if (isOwner) {
                  void fetchOwnerManagementData();
                }
              }}
              className="
                inline-flex
                items-center
                gap-2
                self-start
                sm:self-auto
                px-4
                py-2.5
                border
                border-abss-dark/15
                bg-abss-card
                text-xs
                font-sans font-semibold
                uppercase
                tracking-[0.1em]
                text-abss-text
                hover:border-[#b18b45]
                transition-colors
              "
            >
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>
          </div>

          {/* =================================================
              STAT CARDS
          ================================================= */}

          <div
            className="
              grid
              grid-cols-1
              sm:grid-cols-2
              lg:grid-cols-4
              gap-4
              mb-8
            "
          >
            {/* ENQUIRIES */}

            <div
              className="
                bg-abss-card
                border
                border-abss-dark/12
                p-5
                shadow-[0_12px_35px_rgba(32,35,34,0.05)]
              "
            >
              <div className="flex items-start justify-between">
                <div>
                  <p
                    className="
                      text-xs
                      font-sans font-semibold
                      uppercase
                      tracking-[0.14em]
                      text-abss-muted
                    "
                  >
                    {isStaff ? 'All Enquiries' : 'Your Enquiries'}
                  </p>

                  <p
                    className="
                      mt-2
                      text-3xl
                      font-semibold
                      tracking-tight
                      text-abss-text
                    "
                  >
                    {enquiries.length}
                  </p>
                </div>

                <ClipboardList size={20} className="text-[#b18b45]" />
              </div>
            </div>

            {/* PENDING */}

            <div
              className="
                bg-abss-card
                border
                border-abss-dark/12
                p-5
                shadow-[0_12px_35px_rgba(32,35,34,0.05)]
              "
            >
              <div className="flex items-start justify-between">
                <div>
                  <p
                    className="
                      text-xs
                      font-sans font-semibold
                      uppercase
                      tracking-[0.14em]
                      text-abss-muted
                    "
                  >
                    Pending
                  </p>

                  <p
                    className="
                      mt-2
                      text-3xl
                      font-semibold
                      tracking-tight
                      text-abss-text
                    "
                  >
                    {pendingCount}
                  </p>
                </div>

                <span
                  className="
                    w-8
                    h-8
                    rounded-full
                    border
                    border-[#b18b45]/40
                    flex
                    items-center
                    justify-center
                    text-[#b18b45]
                    text-xs
                  "
                >
                  !
                </span>
              </div>
            </div>

            {/* COMPLETED */}

            <div
              className="
                bg-abss-card
                border
                border-abss-dark/12
                p-5
                shadow-[0_12px_35px_rgba(32,35,34,0.05)]
              "
            >
              <div className="flex items-start justify-between">
                <div>
                  <p
                    className="
                      text-xs
                      font-sans font-semibold
                      uppercase
                      tracking-[0.14em]
                      text-abss-muted
                    "
                  >
                    Completed
                  </p>

                  <p
                    className="
                      mt-2
                      text-3xl
                      font-semibold
                      tracking-tight
                      text-abss-text
                    "
                  >
                    {completedCount}
                  </p>
                </div>

                <CheckCircle2 size={20} className="text-[#b18b45]" />
              </div>
            </div>

            {/* ACCOUNT */}

            <div
              className="
                bg-abss-dark
                text-[#f7f6f2]
                border
                border-abss-dark
                p-5
              "
            >
              <div className="flex items-start justify-between">
                <div>
                  <p
                    className="
                      text-xs
                      font-sans font-semibold
                      uppercase
                      tracking-[0.14em]
                      text-[#aaaead]
                    "
                  >
                    Account Role
                  </p>

                  <p
                    className="
                      mt-2
                      text-xl
                      font-semibold
                      tracking-tight
                    "
                  >
                    {formatRoleLabel(role)}
                  </p>

                  <p className="mt-1 text-xs text-abss-gold">
                    {formatAdminStatusLabel(adminStatus)}
                  </p>
                </div>

                <UserRound size={20} className="text-abss-gold" />
              </div>
            </div>
          </div>

          {/* =================================================
              CONTENT GRID
          ================================================= */}

          <div
            className="
              grid
              grid-cols-1
              lg:grid-cols-12
              gap-6
            "
          >
            {/* =================================================
                RECENT ENQUIRIES
            ================================================= */}

            <div
              className="
                lg:col-span-8
                bg-abss-card
                border
                border-abss-dark/12
                shadow-[0_15px_45px_rgba(32,35,34,0.05)]
              "
            >
              <div
                className="
                  p-5
                  md:p-6
                  border-b
                  border-abss-dark/10
                  flex
                  items-center
                  justify-between
                "
              >
                <div>
                  <p
                    className="
                      text-xs
                      font-sans font-semibold
                      uppercase
                      tracking-[0.14em]
                      text-abss-amber
                    "
                  >
                    Wholesale Activity
                  </p>

                  <h2
                    className="
                      mt-1
                      text-xl
                      font-semibold
                      tracking-tight
                    "
                  >
                    {isStaff ? 'All wholesale enquiries' : 'Recent enquiries'}
                  </h2>
                </div>

                <a
                  href="/#contact"
                  className="
                    hidden
                    sm:inline-flex
                    items-center
                    gap-2
                    text-xs
                    font-sans font-semibold
                    uppercase
                    tracking-[0.12em]
                    text-abss-amber
                    hover:text-[#80652f]
                  "
                >
                  New enquiry
                  <ArrowUpRight size={13} />
                </a>
              </div>

              {enquiriesError && (
                <div
                  role="alert"
                  className="m-5 flex items-start gap-2.5 border border-[#9B3B2E]/35 bg-[#f7e9e6] px-4 py-3 text-xs text-abss-error"
                >
                  <AlertCircle size={15} className="flex-none mt-0.5" />
                  <span>{enquiriesError}</span>
                </div>
              )}

              {enquiriesLoading ? (
                <div className="p-10 text-center">
                  <Loader2
                    size={22}
                    className="mx-auto animate-spin text-abss-amber"
                  />
                  <p className="mt-3 text-xs text-abss-muted">
                    Loading wholesale enquiries…
                  </p>
                </div>
              ) : displayedEnquiries.length === 0 ? (
                <div className="p-8 md:p-10 text-center">
                  <div
                    className="
                      mx-auto
                      w-12
                      h-12
                      rounded-full
                      border
                      border-[#b18b45]/30
                      flex
                      items-center
                      justify-center
                      text-[#b18b45]
                    "
                  >
                    <ClipboardList size={19} />
                  </div>

                  <h3
                    className="
                      mt-4
                      text-lg
                      font-semibold
                    "
                  >
                    No enquiries yet.
                  </h3>

                  <p
                    className="
                      mt-2
                      text-[12px]
                      text-abss-muted
                    "
                  >
                    Submit a wholesale enquiry from the website while signed in
                    and it will appear here.
                  </p>

                  <a
                    href="/#contact"
                    className="
                      mt-5
                      inline-flex
                      items-center
                      gap-2
                      bg-abss-gold
                      text-[#171916]
                      px-5
                      py-3
                      font-sans font-semibold
                      text-xs
                      uppercase
                      tracking-[0.12em]
                    "
                  >
                    Start an enquiry
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              ) : (
                <div>
                  {displayedEnquiries.map((enquiry) => (
                    <div
                      key={enquiry.id}
                      className="
                        p-5
                        border-b
                        border-abss-dark/10
                        last:border-b-0
                        hover:bg-abss-surface/50
                        transition-colors
                      "
                    >
                      <div
                        className="
                          flex
                          flex-col
                          sm:flex-row
                          sm:items-start
                          justify-between
                          gap-4
                        "
                      >
                        <div className="min-w-0 flex-1">
                          <div
                            className="
                              flex
                              items-center
                              gap-3
                              flex-wrap
                            "
                          >
                            <h3
                              className="
                                text-sm
                                font-semibold
                              "
                            >
                              {enquiry.product_name}
                            </h3>

                            <span
                              className="
                                px-2.5
                                py-1
                                border
                                border-[#b18b45]/35
                                text-abss-amber
                                font-sans font-semibold
                                text-xs
                                uppercase
                                tracking-[0.08em]
                              "
                            >
                              {enquiry.status}
                            </span>
                          </div>

                          <p
                            className="
                              mt-1.5
                              text-xs
                              text-abss-muted
                            "
                          >
                            {enquiry.company_name || 'Business enquiry'} •{' '}
                            {enquiry.full_name}
                            {isStaff ? ` (${enquiry.email})` : ''}
                          </p>

                          <p className="mt-2 text-xs leading-5 text-[#626862] line-clamp-2">
                            {enquiry.message}
                          </p>
                        </div>

                        <div className="sm:text-right flex-none">
                          <p
                            className="
                              text-xs
                              font-sans font-semibold
                              uppercase
                              tracking-[0.08em]
                              text-abss-muted
                            "
                          >
                            Submitted
                          </p>

                          <p
                            className="
                              mt-1
                              text-xs
                              text-[#626862]
                            "
                          >
                            {new Date(enquiry.created_at).toLocaleDateString()}
                          </p>

                          {isStaff && (
                            <div className="mt-2.5">
                              <label
                                htmlFor={`status-${enquiry.id}`}
                                className="sr-only"
                              >
                                Update enquiry status
                              </label>
                              <select
                                id={`status-${enquiry.id}`}
                                value={enquiry.status}
                                disabled={updatingEnquiryId === enquiry.id}
                                onChange={(event) => {
                                  void handleUpdateEnquiryStatus(
                                    enquiry.id,
                                    event.target.value as EnquiryStatus
                                  );
                                }}
                                className="
                                  h-8
                                  px-2.5
                                  bg-abss-surface
                                  border
                                  border-abss-dark/20
                                  text-xs
                                  font-medium
                                  text-abss-text
                                  focus:outline-none
                                  focus:border-[#b18b45]
                                  disabled:opacity-60
                                "
                              >
                                {ENQUIRY_STATUS_OPTIONS.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* =================================================
                PROFILE / QUICK ACTIONS
            ================================================= */}

            <div
              className="
                lg:col-span-4
                space-y-6
              "
            >
              {/* PROFILE */}

              <div
                className="
                  bg-abss-dark
                  text-[#f7f6f2]
                  p-6
                  border
                  border-abss-dark
                "
              >
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    mb-6
                  "
                >
                  <div>
                    <p
                      className="
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.14em]
                        text-abss-gold
                      "
                    >
                      Account
                    </p>

                    <h2
                      className="
                        mt-1
                        text-xl
                        font-semibold
                      "
                    >
                      Profile
                    </h2>
                  </div>

                  <UserRound size={20} className="text-abss-gold" />
                </div>

                <div className="space-y-4">
                  <div>
                    <p
                      className="
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.1em]
                        text-[#B8BDB7]
                      "
                    >
                      Name
                    </p>

                    <p className="mt-1 text-sm">
                      {profile?.full_name || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <p
                      className="
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.1em]
                        text-[#B8BDB7]
                      "
                    >
                      Email
                    </p>

                    <p className="mt-1 text-sm break-all">
                      {profile?.email || user?.email || 'Not available'}
                    </p>
                  </div>

                  <div>
                    <p
                      className="
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.1em]
                        text-[#B8BDB7]
                      "
                    >
                      Company & Type
                    </p>

                    <p className="mt-1 text-sm">
                      {profile?.company_name || 'Not specified'}
                    </p>
                    <p className="mt-0.5 text-xs text-abss-gold">
                      {profile?.account_type || 'Wholesale Buyer'}
                    </p>
                  </div>

                  <div>
                    <p
                      className="
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.1em]
                        text-[#B8BDB7]
                      "
                    >
                      Access Role
                    </p>

                    <p className="mt-1 text-sm">
                      {formatRoleLabel(role)} •{' '}
                      {formatAdminStatusLabel(adminStatus)}
                    </p>
                  </div>
                </div>
              </div>

              {/* QUICK ACTIONS */}

              <div
                className="
                  bg-abss-card
                  border
                  border-abss-dark/12
                  p-6
                "
              >
                <p
                  className="
                    text-xs
                    font-sans font-semibold
                    uppercase
                    tracking-[0.14em]
                    text-abss-amber
                  "
                >
                  Quick Actions
                </p>

                <div className="mt-4 space-y-2">
                  <a
                    href="/#products"
                    className="
                      flex
                      items-center
                      justify-between
                      w-full
                      px-4
                      py-3
                      border
                      border-abss-dark/10
                      text-xs
                      font-sans font-semibold
                      uppercase
                      tracking-[0.08em]
                      hover:border-[#b18b45]
                      transition-colors
                    "
                  >
                    Browse Products
                    <ArrowUpRight size={13} />
                  </a>

                  <a
                    href="/#contact"
                    className="
                      flex
                      items-center
                      justify-between
                      w-full
                      px-4
                      py-3
                      bg-abss-gold
                      text-[#171916]
                      text-xs
                      font-sans font-semibold
                      uppercase
                      tracking-[0.08em]
                      hover:bg-[#c9aa68]
                      transition-colors
                    "
                  >
                    New Wholesale Enquiry
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================
              OWNER-ONLY ADMIN MANAGEMENT PANEL
          ================================================= */}

          {isOwner && (
            <div className="mt-8 space-y-6">
              <div
                className="
                  bg-abss-card
                  border
                  border-abss-dark/12
                  shadow-[0_15px_45px_rgba(32,35,34,0.05)]
                "
              >
                <div
                  className="
                    p-5
                    md:p-6
                    border-b
                    border-abss-dark/10
                    flex
                    flex-col
                    sm:flex-row
                    sm:items-center
                    justify-between
                    gap-3
                  "
                >
                  <div>
                    <p
                      className="
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.14em]
                        text-abss-amber
                      "
                    >
                      Owner Admin Panel
                    </p>

                    <h2
                      className="
                        mt-1
                        text-xl
                        font-semibold
                        tracking-tight
                      "
                    >
                      Registered accounts & Admin access
                    </h2>
                  </div>

                  <div className="inline-flex items-center gap-2 text-xs font-medium text-abss-muted">
                    <ShieldCheck size={15} className="text-abss-amber" />
                    <span>Verified Owner Controls</span>
                  </div>
                </div>

                {ownerActionMessage && (
                  <div
                    role="status"
                    className="m-5 flex items-start gap-2.5 border border-[#b18b45]/40 bg-[#b18b45]/[0.08] px-4 py-3 text-xs text-abss-text"
                  >
                    <CheckCircle2
                      size={15}
                      className="text-abss-amber flex-none mt-0.5"
                    />
                    <span>{ownerActionMessage}</span>
                  </div>
                )}

                {ownerError && (
                  <div
                    role="alert"
                    className="m-5 flex items-start gap-2.5 border border-[#9B3B2E]/35 bg-[#f7e9e6] px-4 py-3 text-xs text-abss-error"
                  >
                    <AlertCircle size={15} className="flex-none mt-0.5" />
                    <span>{ownerError}</span>
                  </div>
                )}

                {ownerLoading ? (
                  <div className="p-10 text-center">
                    <Loader2
                      size={22}
                      className="mx-auto animate-spin text-abss-amber"
                    />
                    <p className="mt-3 text-xs text-abss-muted">
                      Loading registered accounts…
                    </p>
                  </div>
                ) : accounts.length === 0 ? (
                  <div className="p-8 text-center text-xs text-abss-muted">
                    No registered accounts found.
                  </div>
                ) : (
                  <div className="divide-y divide-abss-dark/10">
                    {accounts.map((account) => {
                      const isAccountOwner = account.role === 'owner';
                      const isConfirmed = Boolean(account.email_confirmed_at);
                      const isBusy = managingUserId === account.user_id;

                      return (
                        <div
                          key={account.user_id}
                          className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-abss-surface/40 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="text-sm font-semibold text-abss-text">
                                {account.full_name || account.email}
                              </span>

                              <span className="px-2.5 py-0.5 border border-[#b18b45]/35 text-abss-amber text-xs font-semibold uppercase tracking-[0.08em]">
                                {formatRoleLabel(account.role)}
                              </span>

                              <span className="px-2 py-0.5 bg-abss-surface border border-abss-dark/10 text-xs text-abss-muted">
                                {formatAdminStatusLabel(account.admin_status)}
                              </span>

                              {!isConfirmed && (
                                <span className="px-2 py-0.5 bg-[#f7e9e6] border border-[#9B3B2E]/25 text-xs text-abss-error">
                                  Unconfirmed email
                                </span>
                              )}
                            </div>

                            <p className="mt-1.5 text-xs text-abss-muted break-all">
                              {account.email}
                              {account.company_name
                                ? ` • ${account.company_name}`
                                : ''}
                              {` • ${account.account_type}`}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 flex-none">
                            {isAccountOwner ? (
                              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-abss-muted">
                                Protected Owner
                              </span>
                            ) : account.role === 'admin' ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  void handleManageAdminRole(
                                    account.user_id,
                                    'revoke'
                                  );
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#9B3B2E]/40 text-xs font-sans font-semibold uppercase tracking-[0.08em] text-abss-error hover:bg-[#9B3B2E] hover:text-white transition-colors disabled:opacity-60"
                              >
                                {isBusy ? (
                                  <Loader2
                                    size={13}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <UserX size={13} />
                                )}
                                <span>Revoke Admin</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy || !isConfirmed}
                                title={
                                  !isConfirmed
                                    ? 'User must confirm email before receiving Admin access.'
                                    : undefined
                                }
                                onClick={() => {
                                  void handleManageAdminRole(
                                    account.user_id,
                                    account.admin_status === 'pending'
                                      ? 'approve'
                                      : 'promote'
                                  );
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-abss-gold text-[#171916] border border-abss-gold text-xs font-sans font-semibold uppercase tracking-[0.08em] hover:bg-[#c9aa68] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isBusy ? (
                                  <Loader2
                                    size={13}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <UserCheck size={13} />
                                )}
                                <span>
                                  {account.admin_status === 'pending'
                                    ? 'Approve Admin'
                                    : account.admin_status === 'revoked'
                                      ? 'Re-Approve Admin'
                                      : 'Promote to Admin'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* OWNER AUDIT HISTORY */}
              <div
                className="
                  bg-abss-card
                  border
                  border-abss-dark/12
                  shadow-[0_15px_45px_rgba(32,35,34,0.05)]
                "
              >
                <div className="p-5 md:p-6 border-b border-abss-dark/10 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-abss-amber">
                      Security Audit
                    </p>
                    <h2 className="mt-1 text-lg font-semibold tracking-tight">
                      Recent Admin role changes
                    </h2>
                  </div>

                  <History size={18} className="text-abss-amber" />
                </div>

                {auditLogs.length === 0 ? (
                  <div className="p-6 text-center text-xs text-abss-muted">
                    No Admin role changes have been recorded yet.
                  </div>
                ) : (
                  <div className="divide-y divide-abss-dark/10">
                    {auditLogs.map((entry) => (
                      <div
                        key={entry.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold uppercase tracking-[0.08em] text-abss-amber">
                            {entry.action}
                          </span>{' '}
                          <span className="text-abss-text font-medium">
                            {entry.target_email || entry.target_user_ref}
                          </span>{' '}
                          <span className="text-abss-muted">
                            ({entry.previous_role} → {entry.new_role})
                          </span>
                        </div>

                        <span className="text-[#626862]">
                          {new Date(entry.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =================================================
              ROLE / PORTAL NOTICE
          ================================================= */}

          {!isOwner && !isAdmin && (
            <div
              className="
                mt-6
                border
                border-[#b18b45]/25
                bg-[#b18b45]/[0.06]
                px-5
                py-4
                flex
                items-start
                gap-3
              "
            >
              {adminStatus === 'revoked' || adminStatus === 'pending' ? (
                <ShieldAlert
                  size={16}
                  className="text-abss-amber mt-0.5 flex-none"
                />
              ) : (
                <Building2
                  size={16}
                  className="text-abss-amber mt-0.5 flex-none"
                />
              )}

              <p className="text-xs leading-5 text-[#626862]">
                <strong className="text-abss-text">Account access:</strong>{' '}
                {adminStatus === 'pending'
                  ? 'Your account is currently active with Customer access while administrative privileges await explicit verification from the company owner.'
                  : adminStatus === 'revoked'
                    ? 'Administrative privileges for this account were revoked by the company owner. Standard Customer enquiry tracking remains available.'
                    : 'Signed in with Customer access. Enquiries submitted while signed in are stored securely under your ABSS account.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
