import { useEffect, useState } from "react";

export interface Role {
  _id: string;
  value: string;
  label: string;
  description: string;
  icon: string;
  topics: string[];
}

// Module-level cache so roles are only fetched once per session
let cache: Role[] | null = null;
let promise: Promise<Role[]> | null = null;

const fetchRoles = (): Promise<Role[]> => {
  if (!promise) {
    promise = fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/roles`)
      .then(r => r.json())
      .then(data => { cache = data; return data; })
      .catch(() => { promise = null; return []; });
  }
  return promise;
};

export function useRoles() {
  const [roles, setRoles]   = useState<Role[]>(cache ?? []);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache) return;
    fetchRoles().then(data => { setRoles(data); setLoading(false); });
  }, []);

  // Dropdown-ready arrays
  const roleOptions    = roles.map(r => ({ value: r.value, label: r.icon ? `${r.icon} ${r.label}` : r.label }));
  const allRoleOptions = [{ value: "", label: "All Roles" }, ...roleOptions];

  return { roles, loading, roleOptions, allRoleOptions };
}
