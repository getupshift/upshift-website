import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Archive,
  ArchiveRestore,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Inbox,
  Package,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import {
  DEMO_REQUEST_STATUSES,
  DEMO_REQUEST_STATUS_META,
  DIVISIONS,
  DIVISION_META,
  PREFERRED_CONTACT_LABELS,
  PRODUCT_CATEGORIES,
  PRODUCT_PRICING_MODE_LABELS,
  PRODUCT_STATUSES,
  PRODUCT_STATUS_META,
  WAITLIST_STATUSES,
  WAITLIST_STATUS_META,
  type DemoRequestStatus,
  type ProductStatus,
  type WaitlistStatus,
} from "../../../../shared/constants.ts";
import type {
  DemoRequest,
  PaginationMeta,
  ProductRecord,
  ProfileSummary,
  WaitlistEntry,
} from "../../../../shared/types/index.ts";
import { api, downloadProtectedFile } from "../../services/api.ts";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useToast } from "../../hooks/useToast.tsx";
import {
  Badge,
  ConfirmModal,
  EmptyState,
  Field,
  LoadingBlock,
  Modal,
  PageHeader,
  Pagination,
} from "../../components/UI.tsx";
import { formatDate, formatDateTime, publicSiteHref } from "../../utils/format.ts";
import { ProductEditorModal } from "./ProductEditorModal.tsx";

type PageTab = "catalog" | "demos" | "waitlist";

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab");
  const activeTab: PageTab =
    initialTab === "demos" || initialTab === "waitlist" ? initialTab : "catalog";

  const { can } = useAuth();
  const { notify } = useToast();

  // Catalog state
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [prodSearch, setProdSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [editing, setEditing] = useState<ProductRecord | "new" | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<ProductRecord | null>(null);

  // Demo requests state
  const [demos, setDemos] = useState<DemoRequest[]>([]);
  const [demoMeta, setDemoMeta] = useState<PaginationMeta | undefined>();
  const [demosLoading, setDemosLoading] = useState(false);
  const [demoPage, setDemoPage] = useState(1);
  const [demoSearch, setDemoSearch] = useState("");
  const [demoStatusFilter, setDemoStatusFilter] = useState("all");
  const [demoProductFilter, setDemoProductFilter] = useState("all");
  const [selectedDemo, setSelectedDemo] = useState<DemoRequest | null>(null);
  const [deleteDemo, setDeleteDemo] = useState<DemoRequest | null>(null);
  const [team, setTeam] = useState<ProfileSummary[]>([]);

  // Waitlist state
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [waitlistMeta, setWaitlistMeta] = useState<PaginationMeta | undefined>();
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [waitlistPage, setWaitlistPage] = useState(1);
  const [waitlistSearch, setWaitlistSearch] = useState("");
  const [waitlistStatusFilter, setWaitlistStatusFilter] = useState("all");
  const [waitlistProductFilter, setWaitlistProductFilter] = useState("all");
  const [deleteWaitlist, setDeleteWaitlist] = useState<WaitlistEntry | null>(null);

  const switchTab = (tab: PageTab) => {
    setSearchParams(tab === "catalog" ? {} : { tab }, { replace: true });
  };

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const qs = new URLSearchParams();
      if (includeArchived) qs.set("includeArchived", "true");
      const res = await api.get<ProductRecord[]>(`/products?${qs}`);
      setProducts(res.data);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load products.", "error");
    } finally {
      setProductsLoading(false);
    }
  }, [includeArchived, notify]);

  const loadDemos = useCallback(async () => {
    if (!can("leads.read")) return;
    setDemosLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(demoPage), pageSize: "20" });
      if (demoSearch.trim()) qs.set("search", demoSearch.trim());
      if (demoStatusFilter !== "all") qs.set("status", demoStatusFilter);
      if (demoProductFilter !== "all") qs.set("productSlug", demoProductFilter);
      const res = await api.get<DemoRequest[]>(`/demo-requests?${qs}`);
      setDemos(res.data);
      setDemoMeta(res.meta);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load demo requests.", "error");
    } finally {
      setDemosLoading(false);
    }
  }, [can, demoPage, demoSearch, demoStatusFilter, demoProductFilter, notify]);

  const loadWaitlist = useCallback(async () => {
    if (!can("leads.read")) return;
    setWaitlistLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(waitlistPage), pageSize: "20" });
      if (waitlistSearch.trim()) qs.set("search", waitlistSearch.trim());
      if (waitlistStatusFilter !== "all") qs.set("status", waitlistStatusFilter);
      if (waitlistProductFilter !== "all") qs.set("productSlug", waitlistProductFilter);
      const res = await api.get<WaitlistEntry[]>(`/waitlist?${qs}`);
      setWaitlist(res.data);
      setWaitlistMeta(res.meta);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load waitlist.", "error");
    } finally {
      setWaitlistLoading(false);
    }
  }, [can, waitlistPage, waitlistSearch, waitlistStatusFilter, waitlistProductFilter, notify]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (activeTab === "demos") {
      const t = window.setTimeout(() => void loadDemos(), 140);
      return () => window.clearTimeout(t);
    }
    if (activeTab === "waitlist") {
      const t = window.setTimeout(() => void loadWaitlist(), 140);
      return () => window.clearTimeout(t);
    }
  }, [activeTab, loadDemos, loadWaitlist]);

  useEffect(() => {
    if (can("leads.read")) {
      void api
        .get<ProfileSummary[]>("/settings/team")
        .then((r) => setTeam(r.data))
        .catch(() => {});
    }
  }, [can]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (statusFilter !== "all" && p.productStatus !== statusFilter) return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (divisionFilter !== "all" && (p.division ?? "ai") !== divisionFilter) return false;
      if (prodSearch.trim()) {
        const q = prodSearch.trim().toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.slug.toLowerCase().includes(q) &&
          !p.shortDescription.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, statusFilter, categoryFilter, divisionFilter, prodSearch]);

  const stats = useMemo(() => {
    const active = products.filter((p) => !p.isArchived);
    return {
      total: active.length,
      published: active.filter((p) => p.isPublished).length,
      liveOrBeta: active.filter((p) => p.productStatus === "live" || p.productStatus === "beta").length,
      preLaunch: active.filter((p) => p.productStatus !== "live" && p.productStatus !== "beta").length,
    };
  }, [products]);

  const togglePublish = async (prod: ProductRecord) => {
    try {
      await api.patch(`/products/${prod.id}`, { isPublished: !prod.isPublished });
      notify(
        prod.isPublished
          ? `${prod.name} unpublished from /products.`
          : `${prod.name} published live to /products.`,
        "success"
      );
      await loadProducts();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Action failed.", "error");
    }
  };

  const toggleFeatured = async (prod: ProductRecord) => {
    try {
      await api.patch(`/products/${prod.id}`, { isFeatured: !prod.isFeatured });
      notify(`${prod.name} ${prod.isFeatured ? "removed from" : "added to"} featured lineup.`, "success");
      await loadProducts();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update featured state.", "error");
    }
  };

  const toggleArchive = async (prod: ProductRecord) => {
    try {
      await api.patch(`/products/${prod.id}`, { isArchived: !prod.isArchived });
      notify(
        prod.isArchived
          ? `${prod.name} restored (set to Draft).`
          : `${prod.name} archived and removed from /products.`,
        "success"
      );
      await loadProducts();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Action failed.", "error");
    }
  };

  const updateProductStatus = async (prod: ProductRecord, next: ProductStatus) => {
    try {
      await api.patch(`/products/${prod.id}`, { productStatus: next });
      notify(
        `Updated ${prod.name} to ${PRODUCT_STATUS_META[next].label} — synced live to /products.`,
        "success"
      );
      await loadProducts();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to update status.", "error");
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteProduct) return;
    try {
      await api.del(`/products/${deleteProduct.id}`);
      notify(`Deleted ${deleteProduct.name} and removed it from /products.`, "success");
      setDeleteProduct(null);
      await loadProducts();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  };

  const handleDemoStatus = async (id: string, next: DemoRequestStatus) => {
    try {
      const res = await api.patch<DemoRequest>(`/demo-requests/${id}`, { status: next });
      setDemos((prev) => prev.map((d) => (d.id === id ? res.data : d)));
      if (selectedDemo?.id === id) setSelectedDemo(res.data);
      notify(`Demo request marked ${DEMO_REQUEST_STATUS_META[next].label}.`, "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    }
  };

  const handleDeleteDemo = async () => {
    if (!deleteDemo) return;
    try {
      await api.del(`/demo-requests/${deleteDemo.id}`);
      notify("Demo request deleted.", "success");
      setDeleteDemo(null);
      await loadDemos();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  };

  const handleWaitlistStatus = async (id: string, next: WaitlistStatus) => {
    try {
      const res = await api.patch<WaitlistEntry>(`/waitlist/${id}`, { status: next });
      setWaitlist((prev) => prev.map((w) => (w.id === id ? res.data : w)));
      notify(`Waitlist entry marked ${WAITLIST_STATUS_META[next].label}.`, "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    }
  };

  const handleDeleteWaitlist = async () => {
    if (!deleteWaitlist) return;
    try {
      await api.del(`/waitlist/${deleteWaitlist.id}`);
      notify("Waitlist entry removed.", "success");
      setDeleteWaitlist(null);
      await loadWaitlist();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  };

  return (
    <>
      <PageHeader
        title="Products Showcase"
        subtitle="Manage UPSHIFT software products, truthful release statuses, screenshots, demo requests, and early-access waitlists."
        actions={
          <>
            <div className="tabs">
              <button
                type="button"
                className={`tab-btn ${activeTab === "catalog" ? "active" : ""}`}
                onClick={() => switchTab("catalog")}
              >
                <Package size={14} /> Catalog
              </button>
              {can("leads.read") && (
                <>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === "demos" ? "active" : ""}`}
                    onClick={() => switchTab("demos")}
                  >
                    <Inbox size={14} /> Demo Requests
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === "waitlist" ? "active" : ""}`}
                    onClick={() => switchTab("waitlist")}
                  >
                    <Clock size={14} /> Waitlist
                  </button>
                </>
              )}
            </div>
            <a
              href={publicSiteHref("/products")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <ExternalLink size={14} /> Open /products
            </a>
            {activeTab === "catalog" && can("products.write") && (
              <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
                <Plus size={15} /> New Product
              </button>
            )}
          </>
        }
      />

      {activeTab === "catalog" && (
        <>
          <div className="grid-kpi">
            <div className="card kpi-card">
              <div className="kpi-top">
                <span>Active Products</span>
                <span className="kpi-icon blue"><Package size={16} /></span>
              </div>
              <div className="kpi-value">{stats.total}</div>
              <div className="kpi-meta">{stats.published} published on /products</div>
            </div>
            <div className="card kpi-card">
              <div className="kpi-top">
                <span>Published Live</span>
                <span className="kpi-icon green"><ExternalLink size={16} /></span>
              </div>
              <div className="kpi-value">{stats.published}</div>
              <div className="kpi-meta">Visible in public showcase</div>
            </div>
            <div className="card kpi-card">
              <div className="kpi-top">
                <span>Live / Beta Software</span>
                <span className="kpi-icon green"><Star size={16} /></span>
              </div>
              <div className="kpi-value">{stats.liveOrBeta}</div>
              <div className="kpi-meta">Ready for customer rollout</div>
            </div>
            <div className="card kpi-card">
              <div className="kpi-top">
                <span>Pre-Launch</span>
                <span className="kpi-icon amber"><Clock size={16} /></span>
              </div>
              <div className="kpi-value">{stats.preLaunch}</div>
              <div className="kpi-meta">Prototype, in dev, or coming soon</div>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={15} />
              <input
                className="input"
                placeholder="Search products..."
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
              />
            </div>
            <select
              className="select"
              style={{ width: 165 }}
              value={divisionFilter}
              onChange={(e) => setDivisionFilter(e.target.value)}
            >
              <option value="all">All Divisions</option>
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>{DIVISION_META[d].label}</option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 170 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              {PRODUCT_STATUSES.map((s) => (
                <option key={s} value={s}>{PRODUCT_STATUS_META[s].label}</option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 195 }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <label className="row muted" style={{ fontSize: 12.5, paddingLeft: 4 }}>
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
              />
              Show archived
            </label>
          </div>

          {productsLoading ? (
            <div className="card"><LoadingBlock rows={5} /></div>
          ) : filteredProducts.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={<Package size={20} />}
                title="No products match your filters"
                description="Create a new product or adjust the status/category filters to view archived or pre-launch items."
              />
            </div>
          ) : (
            <div className="card" style={{ overflow: "hidden" }}>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category / Division</th>
                      <th>Release Status</th>
                      <th>Visibility</th>
                      <th>Pricing</th>
                      <th>Media</th>
                      <th style={{ width: 220 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id} style={{ opacity: p.isArchived ? 0.65 : 1 }}>
                        <td>
                          <div className="row" style={{ gap: 10 }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-icon"
                              style={{ width: 26, height: 26 }}
                              onClick={() => void toggleFeatured(p)}
                              title="Toggle featured"
                              aria-label={p.isFeatured ? "Unfeature product" : "Feature product"}
                              disabled={!can("products.write")}
                            >
                              <Star
                                size={14}
                                fill={p.isFeatured ? "#D69A35" : "none"}
                                color={p.isFeatured ? "#D69A35" : "var(--text-tertiary)"}
                              />
                            </button>
                            <div>
                              <div style={{ fontWeight: 600 }}>{p.name}</div>
                              <div className="subtle mono">/products/{p.slug}</div>
                            </div>
                          </div>
                        </td>
                        <td className="muted">
                          <div>{p.category}</div>
                          <div style={{ marginTop: 3 }}>
                            <Badge tone={DIVISION_META[p.division ?? "ai"].tone}>
                              {DIVISION_META[p.division ?? "ai"].shortLabel}
                            </Badge>
                          </div>
                        </td>
                        <td>
                          {can("products.write") ? (
                            <select
                              className="select"
                              style={{ height: 28, fontSize: 12, padding: "0 8px", width: 148 }}
                              value={p.productStatus}
                              onChange={(e) => void updateProductStatus(p, e.target.value as ProductStatus)}
                            >
                              {PRODUCT_STATUSES.map((s) => (
                                <option key={s} value={s}>{PRODUCT_STATUS_META[s].label}</option>
                              ))}
                            </select>
                          ) : (
                            <Badge tone={PRODUCT_STATUS_META[p.productStatus].tone}>
                              {PRODUCT_STATUS_META[p.productStatus].label}
                            </Badge>
                          )}
                        </td>
                        <td>
                          {p.isArchived ? (
                            <Badge tone="neutral">Archived</Badge>
                          ) : p.isPublished ? (
                            <Badge tone="green">Published</Badge>
                          ) : (
                            <Badge tone="amber">Draft</Badge>
                          )}
                        </td>
                        <td className="muted">
                          {p.pricingLabel || PRODUCT_PRICING_MODE_LABELS[p.pricingMode]}
                        </td>
                        <td className="muted">
                          {p.coverImageUrl ? "Cover" : "Mockup"} · {p.screenshots.length} shot{p.screenshots.length === 1 ? "" : "s"}
                        </td>
                        <td>
                          <div className="row" style={{ justifyContent: "flex-end", gap: 4 }}>
                            {!p.isArchived && can("products.publish") && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => void togglePublish(p)}
                              >
                                {p.isPublished ? "Unpublish" : "Publish"}
                              </button>
                            )}
                            {p.isPublished && !p.isArchived && (
                              <a
                                href={publicSiteHref(`/products/${p.slug}`)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-ghost btn-icon"
                                title="View public page"
                                aria-label={`View ${p.name}`}
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                            {can("products.write") && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-icon"
                                  onClick={() => setEditing(p)}
                                  title="Edit product"
                                  aria-label={`Edit ${p.name}`}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-icon"
                                  onClick={() => void toggleArchive(p)}
                                  title={p.isArchived ? "Restore product" : "Archive product"}
                                  aria-label={p.isArchived ? `Restore ${p.name}` : `Archive ${p.name}`}
                                >
                                  {p.isArchived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
                                </button>
                              </>
                            )}
                            {can("products.delete") && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                onClick={() => setDeleteProduct(p)}
                                title="Delete product"
                                aria-label={`Delete ${p.name}`}
                              >
                                <Trash2 size={14} color="var(--danger)" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === "demos" && (
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search size={15} />
              <input
                className="input"
                placeholder="Search name, email, company, ref..."
                value={demoSearch}
                onChange={(e) => {
                  setDemoSearch(e.target.value);
                  setDemoPage(1);
                }}
              />
            </div>
            <select
              className="select"
              style={{ width: 160 }}
              value={demoStatusFilter}
              onChange={(e) => {
                setDemoStatusFilter(e.target.value);
                setDemoPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              {DEMO_REQUEST_STATUSES.map((s) => (
                <option key={s} value={s}>{DEMO_REQUEST_STATUS_META[s].label}</option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 190 }}
              value={demoProductFilter}
              onChange={(e) => {
                setDemoProductFilter(e.target.value);
                setDemoPage(1);
              }}
            >
              <option value="all">All Products</option>
              {products.map((p) => (
                <option key={p.id} value={p.slug}>{p.name}</option>
              ))}
            </select>
            {can("leads.export") && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  void downloadProtectedFile(
                    `/demo-requests/export${demoStatusFilter !== "all" ? `?status=${encodeURIComponent(demoStatusFilter)}` : ""}`,
                    `upshift-demo-requests-${new Date().toISOString().slice(0, 10)}.csv`
                  ).then(() => notify("Demo requests CSV exported.", "success"))
                   .catch((err) => notify(err instanceof Error ? err.message : "Export failed.", "error"))
                }
              >
                <Download size={14} /> Export CSV
              </button>
            )}
          </div>

          {demosLoading ? (
            <div className="card"><LoadingBlock rows={5} /></div>
          ) : demos.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={<Inbox size={20} />}
                title="No demo requests yet"
                description="Submissions from /products and product detail pages will appear here securely with full requirements and consent timestamps."
              />
            </div>
          ) : (
            <div className="card" style={{ overflow: "hidden" }}>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Contact</th>
                      <th>Company</th>
                      <th>Product</th>
                      <th>Preferred Method</th>
                      <th>Status</th>
                      <th>Received</th>
                      <th style={{ width: 100 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {demos.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <button
                            type="button"
                            onClick={() => setSelectedDemo(d)}
                            style={{
                              background: "none",
                              border: "none",
                              padding: 0,
                              cursor: "pointer",
                              color: "var(--primary)",
                              fontWeight: 600,
                              textAlign: "left",
                            }}
                          >
                            {d.name}
                          </button>
                          <div className="subtle">{d.businessEmail}</div>
                          <div className="subtle mono">{d.referenceId || "—"}</div>
                        </td>
                        <td className="muted">{d.company}</td>
                        <td style={{ fontWeight: 500 }}>{d.productName}</td>
                        <td className="muted">
                          <div>{PREFERRED_CONTACT_LABELS[d.preferredContactMethod]}</div>
                          {d.contactDetail && <div className="subtle">{d.contactDetail}</div>}
                        </td>
                        <td>
                          {can("leads.write") ? (
                            <select
                              className="select"
                              style={{ height: 28, fontSize: 12, padding: "0 8px", width: 128 }}
                              value={d.status}
                              onChange={(e) => void handleDemoStatus(d.id, e.target.value as DemoRequestStatus)}
                            >
                              {DEMO_REQUEST_STATUSES.map((s) => (
                                <option key={s} value={s}>{DEMO_REQUEST_STATUS_META[s].label}</option>
                              ))}
                            </select>
                          ) : (
                            <Badge tone={DEMO_REQUEST_STATUS_META[d.status].tone}>
                              {DEMO_REQUEST_STATUS_META[d.status].label}
                            </Badge>
                          )}
                        </td>
                        <td className="muted">{formatDate(d.createdAt)}</td>
                        <td>
                          <div className="row" style={{ justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setSelectedDemo(d)}
                            >
                              View
                            </button>
                            {can("leads.delete") && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                onClick={() => setDeleteDemo(d)}
                                aria-label={`Delete request from ${d.name}`}
                              >
                                <Trash2 size={14} color="var(--danger)" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination meta={demoMeta} onPage={setDemoPage} />
            </div>
          )}
        </>
      )}

      {activeTab === "waitlist" && (
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search size={15} />
              <input
                className="input"
                placeholder="Search email, name, company..."
                value={waitlistSearch}
                onChange={(e) => {
                  setWaitlistSearch(e.target.value);
                  setWaitlistPage(1);
                }}
              />
            </div>
            <select
              className="select"
              style={{ width: 155 }}
              value={waitlistStatusFilter}
              onChange={(e) => {
                setWaitlistStatusFilter(e.target.value);
                setWaitlistPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              {WAITLIST_STATUSES.map((s) => (
                <option key={s} value={s}>{WAITLIST_STATUS_META[s].label}</option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 190 }}
              value={waitlistProductFilter}
              onChange={(e) => {
                setWaitlistProductFilter(e.target.value);
                setWaitlistPage(1);
              }}
            >
              <option value="all">All Products</option>
              {products.map((p) => (
                <option key={p.id} value={p.slug}>{p.name}</option>
              ))}
            </select>
            {can("leads.export") && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  void downloadProtectedFile(
                    `/waitlist/export${waitlistProductFilter !== "all" ? `?productSlug=${encodeURIComponent(waitlistProductFilter)}` : ""}`,
                    `upshift-waitlist-${new Date().toISOString().slice(0, 10)}.csv`
                  ).then(() => notify("Waitlist CSV exported.", "success"))
                   .catch((err) => notify(err instanceof Error ? err.message : "Export failed.", "error"))
                }
              >
                <Download size={14} /> Export CSV
              </button>
            )}
          </div>

          {waitlistLoading ? (
            <div className="card"><LoadingBlock rows={5} /></div>
          ) : waitlist.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={<Users size={20} />}
                title="No early-access signups yet"
                description="Visitors joining the waitlist on pre-launch product pages will be collected here with privacy consent records."
              />
            </div>
          ) : (
            <div className="card" style={{ overflow: "hidden" }}>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Name &amp; Company</th>
                      <th>Product</th>
                      <th>Consent</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th style={{ width: 60 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {waitlist.map((w) => (
                      <tr key={w.id}>
                        <td style={{ fontWeight: 500 }}>{w.email}</td>
                        <td className="muted">
                          <div>{w.name || "—"}</div>
                          {w.company && <div className="subtle">{w.company}</div>}
                        </td>
                        <td>{w.productName}</td>
                        <td>
                          <Badge tone={w.consentAccepted ? "green" : "neutral"}>
                            {w.consentAccepted ? "Recorded" : "Missing"}
                          </Badge>
                        </td>
                        <td>
                          {can("leads.write") ? (
                            <select
                              className="select"
                              style={{ height: 28, fontSize: 12, padding: "0 8px", width: 126 }}
                              value={w.status}
                              onChange={(e) => void handleWaitlistStatus(w.id, e.target.value as WaitlistStatus)}
                            >
                              {WAITLIST_STATUSES.map((s) => (
                                <option key={s} value={s}>{WAITLIST_STATUS_META[s].label}</option>
                              ))}
                            </select>
                          ) : (
                            <Badge tone={WAITLIST_STATUS_META[w.status].tone}>
                              {WAITLIST_STATUS_META[w.status].label}
                            </Badge>
                          )}
                        </td>
                        <td className="muted">{formatDate(w.createdAt)}</td>
                        <td>
                          {can("leads.delete") && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-icon"
                              onClick={() => setDeleteWaitlist(w)}
                              aria-label={`Remove ${w.email}`}
                            >
                              <Trash2 size={14} color="var(--danger)" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination meta={waitlistMeta} onPage={setWaitlistPage} />
            </div>
          )}
        </>
      )}

      {editing && (
        <ProductEditorModal
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void loadProducts();
          }}
        />
      )}

      {selectedDemo && (
        <DemoDetailModal
          demo={selectedDemo}
          team={team}
          canWrite={can("leads.write")}
          onClose={() => setSelectedDemo(null)}
          onSaved={(updated) => {
            setDemos((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
            setSelectedDemo(null);
          }}
        />
      )}

      {deleteProduct && (
        <ConfirmModal
          title="Delete Product"
          message={`Permanently delete "${deleteProduct.name}"? Consider archiving instead to preserve history.`}
          confirmLabel="Delete Product"
          onCancel={() => setDeleteProduct(null)}
          onConfirm={() => void handleDeleteProduct()}
        />
      )}

      {deleteDemo && (
        <ConfirmModal
          title="Delete Demo Request"
          message={`Remove demo request from "${deleteDemo.name}" (${deleteDemo.company})?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteDemo(null)}
          onConfirm={() => void handleDeleteDemo()}
        />
      )}

      {deleteWaitlist && (
        <ConfirmModal
          title="Remove Waitlist Entry"
          message={`Remove "${deleteWaitlist.email}" from the ${deleteWaitlist.productName} waitlist?`}
          confirmLabel="Remove"
          onCancel={() => setDeleteWaitlist(null)}
          onConfirm={() => void handleDeleteWaitlist()}
        />
      )}
    </>
  );
}

function DemoDetailModal({
  demo,
  team,
  canWrite,
  onClose,
  onSaved,
}: {
  demo: DemoRequest;
  team: ProfileSummary[];
  canWrite: boolean;
  onClose: () => void;
  onSaved: (updated: DemoRequest) => void;
}) {
  const { notify } = useToast();
  const [status, setStatus] = useState<DemoRequestStatus>(demo.status);
  const [assignedTo, setAssignedTo] = useState(demo.assignedTo ?? "");
  const [internalNotes, setInternalNotes] = useState(demo.internalNotes ?? "");
  const [busy, setBusy] = useState(false);

  const handleSave = async () => {
    setBusy(true);
    try {
      const res = await api.patch<DemoRequest>(`/demo-requests/${demo.id}`, {
        status,
        assignedTo: assignedTo || null,
        internalNotes: internalNotes.trim() || null,
      });
      notify("Demo request updated.", "success");
      onSaved(res.data);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`Demo Request — ${demo.referenceId || demo.name}`}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {canWrite && (
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void handleSave()}>
              {busy ? "Saving..." : "Save Update"}
            </button>
          )}
        </>
      }
    >
      <div className="stack">
        <div className="form-grid">
          <div>
            <div className="subtle">Requester</div>
            <div style={{ fontWeight: 600 }}>{demo.name}</div>
            <div className="muted">{demo.businessEmail}</div>
          </div>
          <div>
            <div className="subtle">Company &amp; Product</div>
            <div style={{ fontWeight: 600 }}>{demo.company}</div>
            <div className="muted">{demo.productName}</div>
          </div>
          <div>
            <div className="subtle">Preferred Contact</div>
            <div>{PREFERRED_CONTACT_LABELS[demo.preferredContactMethod]}</div>
            {demo.contactDetail && <div className="muted">{demo.contactDetail}</div>}
          </div>
          <div>
            <div className="subtle">Submitted &amp; Consent</div>
            <div className="muted">{formatDateTime(demo.createdAt)}</div>
            <div className="subtle">
              Privacy consent: {demo.consentAccepted ? "Accepted" : "No"} · {demo.sourcePage || "/products"}
            </div>
          </div>
        </div>

        <div className="card card-pad" style={{ background: "var(--bg)" }}>
          <div className="field-label" style={{ marginBottom: 6 }}>Requirements</div>
          <p style={{ margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.55 }}>{demo.requirements}</p>
        </div>

        {canWrite && (
          <div className="form-grid">
            <Field label="Status">
              <select
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as DemoRequestStatus)}
              >
                {DEMO_REQUEST_STATUSES.map((s) => (
                  <option key={s} value={s}>{DEMO_REQUEST_STATUS_META[s].label}</option>
                ))}
              </select>
            </Field>
            <Field label="Assign Owner">
              <select
                className="select"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <option value="">Unassigned</option>
                {team.map((m) => (
                  <option key={m.id} value={m.id}>{m.fullName}</option>
                ))}
              </select>
            </Field>
            <Field label="Internal Notes" span2>
              <textarea
                className="textarea"
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Call outcome, scheduling notes, next steps..."
              />
            </Field>
          </div>
        )}
      </div>
    </Modal>
  );
}
