import type { EquipmentWithOwner } from "@idp/schema/entity/equipment";
import { ROLE_IDS } from "@idp/schema/entity/role";
import { useCallback } from "react";
import { Edit, Plus, Trash } from "react-feather";
import { css } from "styled-system/css";
import { DeleteConfirmation } from "~/components/feature/delete-confirmation";
import { UserDisplay } from "~/components/feature/user/user-display";
import { ConfirmDialog } from "~/components/logic/callable/confirm";
import { ButtonLike } from "~/components/ui/button-like";
import { IconButton } from "~/components/ui/icon-button";
import { Table } from "~/components/ui/table";
import { useAuth } from "~/hooks/use-auth";
import { formatDateTime } from "~/utils/date";
import { useCreateEquipment } from "../hooks/use-create-equipments";
import { useDeleteEquipment } from "../hooks/use-delete-equipments";
import { useEquipments } from "../hooks/use-equipments";
import { useUpdateEquipment } from "../hooks/use-update-equipments";
import { EquipmentDialog } from "./callable-equipment-dialog";

export const EquipmentEditor = () => {
	const { user } = useAuth();
	const canManageEquipments =
		user?.roles.some(
			(role) => role.id === ROLE_IDS.ADMIN || role.id === ROLE_IDS.ACCOUNTANT,
		) ?? false;
	const { data: equipments } = useEquipments();
	const { mutate: createEquipment } = useCreateEquipment();
	const { mutate: updateEquipment } = useUpdateEquipment();
	const { mutate: deleteEquipment } = useDeleteEquipment();

	const handleCreateEquipment = useCallback(async () => {
		const res = await EquipmentDialog.call({});
		if (res.type === "dismiss") return;
		createEquipment(res.payload);
	}, [createEquipment]);

	const handleEditEquipment = useCallback(
		async (equipment: EquipmentWithOwner) => {
			const res = await EquipmentDialog.call({ equipment });
			if (res.type === "dismiss") return;
			updateEquipment({
				...equipment,
				...res.payload,
			});
		},
		[updateEquipment],
	);

	const handleDeleteEquipment = useCallback(
		async (equipment: EquipmentWithOwner) => {
			const res = await ConfirmDialog.call({
				title: "備品の削除",
				children: <DeleteConfirmation title={equipment.name} />,
				danger: true,
			});
			if (res.type === "dismiss") return;
			deleteEquipment(equipment);
		},
		[deleteEquipment],
	);

	return (
		<div>
			<div
				className={css({
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: 4,
				})}
			>
				<h2
					className={css({
						fontSize: "xl",
						fontWeight: "bold",
						color: "gray.600",
					})}
				>
					備品一覧
				</h2>
				{canManageEquipments && (
					<button type="button" onClick={handleCreateEquipment}>
						<ButtonLike variant="primary" size="sm">
							<Plus size={16} />
							備品を追加
						</ButtonLike>
					</button>
				)}
			</div>
			{equipments && equipments.length > 0 ? (
				<Table.Root>
					<thead>
						<Table.Tr>
							<Table.Th>備品名</Table.Th>
							<Table.Th>説明</Table.Th>
							<Table.Th>作成日</Table.Th>
							<Table.Th>最終更新</Table.Th>
							<Table.Th>所有者</Table.Th>
							{canManageEquipments && <Table.Th>操作</Table.Th>}
						</Table.Tr>
					</thead>
					<tbody>
						{equipments.map((equipment) => (
							<Table.Tr key={equipment.id}>
								<Table.Td>
									<span className={css({ fontWeight: "bold" })}>
										{equipment.name}
									</span>
								</Table.Td>
								<Table.Td>
									{equipment.description && (
										<span
											className={css({
												textOverflow: "ellipsis",
												overflowX: "hidden",
												whiteSpace: "nowrap",
												display: "block",
												maxWidth: 800,
											})}
										>
											{equipment.description}
										</span>
									)}
								</Table.Td>
								<Table.Td>{formatDateTime(equipment.createdAt)}</Table.Td>
								<Table.Td>{formatDateTime(equipment.updatedAt)}</Table.Td>
								<Table.Td>
									<UserDisplay
										iconURL={equipment.owner.profileImageURL}
										name={equipment.owner.displayName || ""}
										displayId={equipment.owner.displayId || ""}
										link
									/>
								</Table.Td>
								{canManageEquipments && (
									<Table.Td>
										<div
											className={css({
												display: "flex",
												gap: 2,
												width: "fit-content",
											})}
										>
											<IconButton
												label="編集"
												onClick={() => handleEditEquipment(equipment)}
											>
												<Edit size={16} />
											</IconButton>
											/
											<IconButton
												label="削除"
												color="danger"
												onClick={() => handleDeleteEquipment(equipment)}
											>
												<Trash size={16} />
											</IconButton>
										</div>
									</Table.Td>
								)}
							</Table.Tr>
						))}
					</tbody>
				</Table.Root>
			) : (
				<p
					className={css({
						color: "gray.500",
						textAlign: "center",
						marginTop: 4,
						marginBottom: 4,
					})}
				>
					備品がありません
				</p>
			)}
		</div>
	);
};
