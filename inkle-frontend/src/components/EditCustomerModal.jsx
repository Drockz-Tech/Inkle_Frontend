import { useEffect, useState } from "react";
import { getCountries } from "../api/countries";

export default function EditCustomerModal({
  open,
  customer,
  onClose,
  onSave,
}) {
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [countries, setCountries] = useState([]);
  const [errors, setErrors] = useState({});
  function validate() {
  const newErrors = {};

  if (!name.trim()) newErrors.name = "Name is required";
  if (!country) newErrors.country = "Country is required";

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
}


  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setCountry(customer.country);
    }
  }, [customer]);

  useEffect(() => {
    getCountries().then(setCountries);
  }, []);

  if (!open || !customer) return null;

  return (
    <div style={styles.overlay}>
      <div
  style={styles.modal}
  tabIndex={-1}
  onKeyDown={e => {
    if (e.key === "Escape") onClose();
    if (e.key === "Enter") {
      e.preventDefault();
      if (validate()) {
        onSave({ ...customer, name, country });
      }
    }
  }}
>

        <h2 style={styles.title}>Edit Customer</h2>

        <label style={styles.label}>Name</label>
        <input
        autoFocus
  className={`edit-input ${errors.name ? "error" : ""}`}
  style={styles.input}
  value={name}
  onChange={e => setName(e.target.value)}
/>

{errors.name && (
  <div style={styles.errorText}>{errors.name}</div>
)}


       <label style={styles.label}>Country</label>

<div style={styles.selectWrapper}>
  <span style={styles.locationIcon}>📍</span>
  <select
  className={`edit-select ${errors.country ? "error" : ""}`}
  style={styles.select}
  value={country}
  onChange={e => setCountry(e.target.value)}
>

    {countries.map(c => (
      <option key={c.id} value={c.name}>
        {c.name}
      </option>
    ))}
  </select>
</div>


        <div style={styles.actions}>
          <button onClick={onClose} style={styles.cancel}>
            Cancel
          </button>
          <button
            style={styles.save}
            disabled={!name.trim() || (!country)}
            onClick={() =>
            {if (!validate()) return;
              
              onSave({
                ...customer,
                name,
                country,
              })
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    background: "#fff",
    borderRadius: "12px",
    width: "420px",
    padding: "24px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
  },
  title: {
    marginBottom: "20px",
    fontSize: "18px",
    fontWeight: 600,
    color: "#030303ff",
  },
  label: {
    fontSize: "13px",
    color: "#6b7280",
    marginBottom: "6px",
    display: "block",
  },
  input: {
  width: "100%",
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
  backgroundColor: "#ffffff",
  color: "#111827",
  fontSize: "14px",
  outline: "none",
},

  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "10px",
  },
  cancel: {
    background: "transparent",
    border: "none",
    color: "#6b7280",
    cursor: "pointer",
  },
  save: {
    background: "#6d28d9",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 18px",
    cursor: "pointer",
  },
  selectWrapper: {
  display: "flex",
  alignItems: "center",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  padding: "0 10px",
  marginBottom: "16px",
  backgroundColor: "#ffffff",
},


locationIcon: {
  marginRight: "6px",
},

select: {
  flex: 1,
  border: "none",
  outline: "none",
  padding: "10px 0",
  fontSize: "14px",
  backgroundColor: "transparent",
  color: "#111827",
},
errorText: {
  color: "#dc2626",
  fontSize: "12px",
  marginTop: "-10px",
  marginBottom: "12px",
},



};
