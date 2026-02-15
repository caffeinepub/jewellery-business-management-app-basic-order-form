import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Order, OrderInput, OrderStatistics, UserProfile, RepairInput, RepairEntry, Employee } from '../backend';
import { Principal } from '@dfinity/principal';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllEmployees() {
  const { actor, isFetching } = useActor();

  return useQuery<Employee[]>({
    queryKey: ['employees'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllEmployees();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddEmployee() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ principal, name }: { principal: Principal; name: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addEmployee(principal, name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
}

export function useGetAllOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['orders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetNextOrderId() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['nextOrderId'],
    queryFn: async () => {
      if (!actor) return BigInt(1);
      return actor.getNextOrderId();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetOrderStatistics() {
  const { actor, isFetching } = useActor();

  return useQuery<OrderStatistics>({
    queryKey: ['orderStatistics'],
    queryFn: async () => {
      if (!actor)
        return {
          totalOrders: BigInt(0),
          pendingOrders: BigInt(0),
          inProgressOrders: BigInt(0),
          completedOrders: BigInt(0),
          deliveredOrders: BigInt(0),
        };
      return actor.getOrderStatistics();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderInput: OrderInput) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createOrder(orderInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['nextOrderId'] });
      queryClient.invalidateQueries({ queryKey: ['orderStatistics'] });
    },
  });
}

export function useUpdateOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, orderInput }: { id: bigint; orderInput: OrderInput }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateOrder(id, orderInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orderStatistics'] });
    },
  });
}

export function useDeleteOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteOrder(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orderStatistics'] });
    },
  });
}

export function useSaveRepairEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (repairInput: RepairInput) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.saveRepairEntry(repairInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repairEntries'] });
    },
  });
}

export function useGetAllRepairEntries() {
  const { actor, isFetching } = useActor();

  return useQuery<RepairEntry[]>({
    queryKey: ['repairEntries'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRepairEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useFilterOrdersByDateRange() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ startDate, endDate }: { startDate: bigint; endDate: bigint }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.filterOrdersByDateRange(startDate, endDate);
    },
  });
}
