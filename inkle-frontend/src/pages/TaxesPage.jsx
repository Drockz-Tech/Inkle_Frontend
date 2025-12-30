import { useEffect, useMemo, useState } from "react";
import Table from "../components/Table";
import EditCustomerModal from "../components/EditCustomerModal";
import { getTaxes, updateTax } from "../api/taxes";

/* ================== Helpers ================== */
function normalizeCountry(country = "") {
  if (!country) return null;
  const c = country.toLowerCase();

  if (c.includes("india")) return "India";
  if (c.includes("united states") || c.includes("usa") || c === "us")
    return "United States";
  if (c.includes("united kingdom") || c === "uk" || c.includes("england"))
    return "United Kingdom";

  return null; // only used for filtering
}

const COUNTRY_OPTIONS = ["India", "United States", "United Kingdom"];

/* ================== Component ================== */
export default function TaxesPage() {
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [countryFilter, setCountryFilter] = useState("");

  /* -------- Fetch Data -------- */
  useEffect(() => {
    getTaxes()
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  /* -------- Normalize Country (DO NOT REMOVE ROWS) -------- */
  const normalizedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      normalizedCountry: normalizeCountry(item.country),
    }));
  }, [data]);

  /* -------- Apply Filter -------- */
  const filteredData = useMemo(() => {
    if (!countryFilter) return normalizedData;

    return normalizedData.filter(
      item => item.normalizedCountry === countryFilter
    );
  }, [normalizedData, countryFilter]);

  /* -------- Columns -------- */
  const columns = useMemo(
    () => [
      {
        header: "Entity",
        accessorKey: "name",
        cell: ({ getValue }) => (
          <span style={styles.entityText}>{getValue()}</span>
        ),
      },

      {
        header: "Gender",
        accessorKey: "gender",
        cell: ({ getValue }) => {
          const raw = getValue();
          const gender = (raw || "").toLowerCase();

          let label = "Not Specified";
          let pillStyle = styles.unspecified;

          if (gender === "male") {
            label = "Male";
            pillStyle = styles.male;
          } else if (gender === "female") {
            label = "Female";
            pillStyle = styles.female;
          }

          return (
            <span
              style={{
                ...styles.genderPill,
                ...pillStyle,
              }}
            >
              {label}
            </span>
          );
        },
      },

      {
        header: "Request date",
        accessorKey: "requestDate",
        cell: ({ getValue }) => {
          const rawDate = getValue();
          const date = new Date(rawDate);

          if (!rawDate || isNaN(date.getTime())) return "—";

          return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          }).format(date);
        },
      },

      {
        header: () => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between", // 👈 pushes filter to end
      width: "100%",
    }}
  >
    <span>Country</span>

    <select
      style={styles.filterSelect}
      value={countryFilter}
      onChange={e => setCountryFilter(e.target.value)}
    >
      <option value="">All</option>
      {COUNTRY_OPTIONS.map(c => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  </div>
),

        accessorKey: "country",
        cell: ({ row }) => {
          const original = row.original.country;
          const normalized = row.original.normalizedCountry;

          let displayCountry = "Not Specified";
          let textStyle = styles.unspecifiedCountry;

          if (normalized) {
            displayCountry = normalized;
            textStyle = styles.normalizedCountry;
          } else if (original && original.trim()) {
            displayCountry = original;
            textStyle = styles.originalCountry;
          }

          return (
            <div style={styles.countryCell}>
              <span style={textStyle}>📍 {displayCountry}</span>
              <span
                style={styles.editIcon}
                onClick={() => setSelected(row.original)}
              >
                ✏️
              </span>
            </div>
          );
        },
      },
    ],
    [countryFilter]
  );

  /* -------- Save -------- */
  async function handleSave(updated) {
    await updateTax(updated.id, updated);
    setData(prev =>
      prev.map(item => (item.id === updated.id ? updated : item))
    );
    setSelected(null);
  }

  if (loading) return <div>Loading...</div>;

  return (
    <>
      <Table data={filteredData} columns={columns} />
      <EditCustomerModal
        open={Boolean(selected)}
        customer={selected}
        onClose={() => setSelected(null)}
        onSave={handleSave}
      />
    </>
  );
}

/* ================== Styles ================== */
const styles = {
  entityText: {
    color: "#5622FF",
    fontWeight: 500,
  },

  genderPill: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "4px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 500,
    minWidth: "90px",
  },

  male: {
    backgroundColor: "#fcf2f3",
    color: "#bf1a2f",
  },

  female: {
    backgroundColor: "#ebf5fb",
    color: "#2D7BB9",
  },

  unspecified: {
    backgroundColor: "#f3f4f6",
    color: "#6b7280",
  },

  countryHeader: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },

  filterSelect: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "12px",
    color: "#6b7280",
  },

  countryCell: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },

  normalizedCountry: {
    color: "#111827"
  },

  originalCountry: {
    color: "#374151",
  },

  unspecifiedCountry: {
    color: "#9ca3af",
    fontStyle: "italic",
  },

  editIcon: {
    cursor: "pointer",
    fontSize: "14px",
  },
};
