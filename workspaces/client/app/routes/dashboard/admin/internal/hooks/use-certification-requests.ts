import { useQuery } from "@tanstack/react-query";
import { useRepository } from "~/hooks/use-repository";

export const useCertificationRequests = (enabled = true) => {
	const { certificationRepository } = useRepository();
	return useQuery({
		queryKey: certificationRepository.getAllCertificationRequests$$key(),
		queryFn: certificationRepository.getAllCertificationRequests,
		enabled,
		initialData: [],
	});
};
