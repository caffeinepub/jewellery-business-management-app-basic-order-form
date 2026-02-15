import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface WeightInfo {
    deductWeight: number;
    addedWeight: number;
    exchangeWeight: number;
    totalWeight: number;
}
export interface RepairInput {
    status: Status;
    assignTo: Principal;
    date: bigint;
    item: string;
    deliveryDate: bigint;
    charges: number;
    material: Material;
}
export interface OrderStatistics {
    totalOrders: bigint;
    pendingOrders: bigint;
    completedOrders: bigint;
    inProgressOrders: bigint;
    deliveredOrders: bigint;
}
export interface AmountInfo {
    totalCost: number;
    ratePerGram: number;
    otherCharge: number;
    materialCost: number;
    makingCharge: number;
}
export interface RepairEntry {
    status: Status;
    assignTo: Principal;
    date: bigint;
    item: string;
    deliveryDate: bigint;
    charges: number;
    material: Material;
}
export interface OrderInput {
    customerName: string;
    status: Status;
    assignTo: Principal;
    date: bigint;
    item: string;
    weightInfo: WeightInfo;
    deliveryDate: bigint;
    orderType: OrderType;
    amountInfo: AmountInfo;
    phoneNumber: string;
    remarks: string;
    material: Material;
}
export interface Employee {
    principal: Principal;
    name: string;
    role: UserRole;
}
export interface Order {
    id: bigint;
    customerName: string;
    status: Status;
    assignTo: Principal;
    date: bigint;
    item: string;
    weightInfo: WeightInfo;
    deliveryDate: bigint;
    orderType: OrderType;
    amountInfo: AmountInfo;
    phoneNumber: string;
    remarks: string;
    material: Material;
}
export interface UserProfile {
    name: string;
    businessName: string;
}
export enum Material {
    other = "other",
    gold = "gold",
    silver = "silver"
}
export enum OrderType {
    newReadymade = "newReadymade",
    newOrder = "newOrder",
    exchangeOrder = "exchangeOrder",
    exchangeReadymade = "exchangeReadymade"
}
export enum Status {
    pending = "pending",
    completed = "completed",
    delivered = "delivered",
    inProgress = "inProgress"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addEmployee(principal: Principal, name: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrder(orderInput: OrderInput): Promise<bigint>;
    deleteOrder(id: bigint): Promise<void>;
    filterAndSearchOrders(phoneNumberWhereCustomerName: string): Promise<Array<Order>>;
    filterOrdersByDateRange(startDate: bigint, endDate: bigint): Promise<Array<Order>>;
    filterOrdersByStatus(status: Status): Promise<Array<Order>>;
    getAllEmployees(): Promise<Array<Employee>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllRepairEntries(): Promise<Array<RepairEntry>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEmployee(principal: Principal): Promise<Employee | null>;
    getNextOrderId(): Promise<bigint>;
    getOrder(id: bigint): Promise<Order | null>;
    getOrderStatistics(): Promise<OrderStatistics>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveRepairEntry(repairInput: RepairInput): Promise<void>;
    searchOrdersByCustomer(name: string): Promise<Array<Order>>;
    updateOrder(id: bigint, updatedOrder: OrderInput): Promise<void>;
}
