import { UserRolesEnum, type IOrganizationEntity, type IUserEntity } from "invoice-system-common";
import type { ReactNode } from "react";
import { formatAddress, getInitials } from "../../utils/profile";

function Detail({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <span className="min-w-[160px] font-semibold text-slate-800">{label}:</span>
      <span className="text-slate-600">{value ?? "-"}</span>
    </div>
  );
}

export interface ProfileComponentProps {
  user: IUserEntity;
  organization?: IOrganizationEntity | null;
}

export default function ProfileComponent({
  user,
  organization,
}: ProfileComponentProps) {
  const canViewOrganization =
    user.role === UserRolesEnum.OWNER || user.role === UserRolesEnum.TOAA;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-900 text-2xl font-bold text-sky-300">
            {getInitials(user.name)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="text-sm text-slate-500">{user.role}</p>
          </div>
        </div>
        <div className="mt-4 border-t border-slate-200 pt-4">
          <h3 className="mb-3 text-base font-semibold text-slate-900">
            User Profile
          </h3>
          <Detail label="Username" value={user.username} />
          <Detail label="Role" value={user.role} />
          <Detail label="Contact No" value={user.contactNo} />
          <Detail label="Email" value={user.emailId} />
          <Detail
            label="Responsible Person"
            value={user.isResponsiblePerson ? "Yes" : "No"}
          />
          <Detail
            label="Address"
            value={formatAddress([
              user.address,
              user.city,
              user.state,
              user.zipCode,
              user.country,
            ])}
          />
        </div>
      </section>

      {canViewOrganization && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-semibold text-slate-900">
            Organization
          </h3>
          {organization ? (
            <>
              <Detail label="Name" value={organization.name} />
              <Detail
                label="Responsible Person"
                value={organization.responsiblePersonName}
              />
              <Detail label="Primary Contact" value={organization.primaryContactNo} />
              <Detail
                label="Secondary Contact"
                value={organization.secondaryContactNo}
              />
              <Detail label="Email" value={organization.email} />
              <Detail
                label="Address"
                value={formatAddress([
                  organization.address,
                  organization.city,
                  organization.zipcode,
                  organization.state,
                  organization.country,
                ])}
              />
              <Detail label="GST No" value={organization.gstNumber} />
              <Detail label="Account No" value={organization.accountNumber} />
              <Detail label="IFSC Code" value={organization.ifscCode} />
              <Detail label="Status" value={organization.status} />
            </>
          ) : (
            <p className="text-sm text-slate-500">
              Organization details are not available.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
