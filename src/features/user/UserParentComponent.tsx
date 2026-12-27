import type { EntityFilterDataHelper, Nullable } from "invoice-system-common";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Card } from "../../components/common/Card";
import { ErrorState } from "../../components/common/States";
import UserComponent from "./UserComponent";
import UserFormComponent from "./UserFormComponent";
import { UserService } from "./UserService";

export default function UserParentComponent() {
  const { user, token } = useAuth();
  const [helper, setHelper] = useState<Nullable<EntityFilterDataHelper>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    if (!user?.organizationId || !token) {
      console.warn("UsersPage: skipping user fetch (missing organizationId)", {
        hasToken: !!token,
        currentUserId: user?.id,
        organizationId: user?.organizationId,
      });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setHelper(await UserService.search(user.organizationId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, [user?.organizationId, token, user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm((prev) => !prev)}>
          {showForm ? "Close Form" : "Create User"}
        </Button>
      </div>

      {showForm && (
        <Card title="New User">
          <UserFormComponent
            entityFilterDataHelper={helper}
            onSuccess={() => setShowForm(false)}
            onCancel={() => setShowForm(false)}
          />
        </Card>
      )}

      {error && !helper ? (
        <ErrorState message={error} />
      ) : helper ? (
        <UserComponent
          entityFilterDataHelper={helper}
          loading={loading}
          error={error}
        />
      ) : null}
    </div>
  );
}
