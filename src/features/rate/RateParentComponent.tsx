import type { EntityFilterDataHelper, Nullable } from "invoice-system-common";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Card } from "../../components/common/Card";
import { ErrorState } from "../../components/common/States";
import RateComponent from "./RateComponent";
import RateFormComponent from "./RateFormComponent";
import { RateService } from "./RateService";

export default function RateParentComponent() {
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
      setHelper(await RateService.search(user.organizationId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch rates");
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
          {showForm ? "Close Form" : "Create Rate"}
        </Button>
      </div>

      {showForm && helper && (
        <Card title="New Rate">
          <RateFormComponent
            entityFilterDataHelper={helper}
            onSuccess={() => setShowForm(false)}
            onCancel={() => setShowForm(false)}
          />
        </Card>
      )}

      {error && !helper ? (
        <ErrorState message={error} />
      ) : helper ? (
        <RateComponent
          entityFilterDataHelper={helper}
          loading={loading}
          error={error}
        />
      ) : null}
    </div>
  );
}
