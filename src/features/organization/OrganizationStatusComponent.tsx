import {
  OrganizationStatusEnum,
  type IOrganizationEntity,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../../components/common/Button";
import { Card } from "../../components/common/Card";
import { Spinner } from "../../components/common/States";
import { OrganizationService } from "./OrganizationService";

export default function OrganizationStatusComponent() {
  const { state } = useLocation();
  const organization = state?.organization as Nullable<IOrganizationEntity>;
  const [status, setStatus] = useState<Nullable<IOrganizationEntity["status"]>>(
    organization?.status ?? null,
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!organization?.id) return;

    let active = true;
    let interval: ReturnType<typeof setInterval> | null = null;
    const checkStatus = async () => {
      try {
        setLoading(true);
        const result = await OrganizationService.getStatus(organization.id);
        if (!active) return;
        setStatus(result.status);
        if (result.status === OrganizationStatusEnum.APPROVED && interval) {
          clearInterval(interval);
        }
      } catch (err) {
        console.error("Error checking organization status", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    checkStatus();
    interval = setInterval(checkStatus, 10000);
    return () => {
      active = false;
      if (interval) clearInterval(interval);
    };
  }, [organization?.id]);

  if (!organization) {
    return (
      <Card title="Organization Approval Pending">
        <p className="text-sm text-slate-600">
          No organization information available.
        </p>
        <Link to="/" className="mt-4 inline-block text-sm text-sky-700 underline">
          Go to Homepage
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <Card title="Organization Approval Pending" className="w-full max-w-md text-center">
        <p className="text-sm text-slate-600">
          Your organization <strong>{organization.name}</strong> is currently under review.
        </p>
        <p className="mt-3 text-sm text-slate-600">
          Please wait while our team verifies your information. This page will
          automatically update once your organization’s status changes.
        </p>
        <div className="mt-4">
          {loading ? (
            <Spinner label="Checking status..." />
          ) : (
            <p className="text-sm text-slate-800">
              Current Status: <strong>{status ?? "Unknown"}</strong>
            </p>
          )}
        </div>
        {status === OrganizationStatusEnum.APPROVED && (
          <p className="mt-3 text-sm font-medium text-emerald-700">
            Approved! Please log in to continue.
          </p>
        )}
        <div className="mt-6 flex justify-center">
          <Link to="/">
            <Button variant="secondary">Go To Homepage</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
