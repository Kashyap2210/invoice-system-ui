import type { EntityFilterDataHelper, Nullable } from "invoice-system-common";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Card } from "../../components/common/Card";
import { ErrorState } from "../../components/common/States";
import CategoryComponent from "./CategoryComponent";
import CategoryFormComponent from "./CategoryFormComponent";
import { CategoryService } from "./CategoryService";

export default function CategoryParentComponent() {
  const { user, token } = useAuth();
  const [helper, setHelper] = useState<Nullable<EntityFilterDataHelper>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    if (!user?.organizationId || !token) return;
    setLoading(true);
    setError(null);
    try {
      setHelper(await CategoryService.search(user.organizationId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  }, [user?.organizationId, token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm((prev) => !prev)}>
          {showForm ? "Close Form" : "Create Category"}
        </Button>
      </div>

      {showForm && helper && (
        <Card title="New Category">
          <CategoryFormComponent
            entityFilterDataHelper={helper}
            onSuccess={() => setShowForm(false)}
            onCancel={() => setShowForm(false)}
          />
        </Card>
      )}

      {error && !helper ? (
        <ErrorState message={error} />
      ) : helper ? (
        <CategoryComponent
          entityFilterDataHelper={helper}
          loading={loading}
          error={error}
        />
      ) : null}
    </div>
  );
}
