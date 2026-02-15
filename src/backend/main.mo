import List "mo:core/List";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

// Add with clause referring to migration function

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Material = {
    #gold;
    #silver;
    #other;
  };

  type OrderType = {
    #newOrder;
    #exchangeOrder;
    #newReadymade;
    #exchangeReadymade;
  };

  type Status = {
    #pending;
    #inProgress;
    #completed;
    #delivered;
  };

  type WeightInfo = {
    exchangeWeight : Float;
    deductWeight : Float;
    addedWeight : Float;
    totalWeight : Float;
  };

  type AmountInfo = {
    ratePerGram : Float;
    materialCost : Float;
    makingCharge : Float;
    otherCharge : Float;
    totalCost : Float;
  };

  public type Order = {
    id : Nat;
    date : Int;
    customerName : Text;
    phoneNumber : Text;
    material : Material;
    item : Text;
    orderType : OrderType;
    weightInfo : WeightInfo;
    amountInfo : AmountInfo;
    deliveryDate : Int;
    assignTo : Principal;
    status : Status;
    remarks : Text;
  };

  type OrderInput = {
    date : Int;
    customerName : Text;
    phoneNumber : Text;
    material : Material;
    item : Text;
    orderType : OrderType;
    weightInfo : WeightInfo;
    amountInfo : AmountInfo;
    deliveryDate : Int;
    assignTo : Principal;
    status : Status;
    remarks : Text;
  };

  type RepairEntry = {
    date : Int;
    material : Material;
    item : Text;
    charges : Float;
    assignTo : Principal;
    deliveryDate : Int;
    status : Status;
  };

  type RepairInput = {
    date : Int;
    material : Material;
    item : Text;
    charges : Float;
    assignTo : Principal;
    deliveryDate : Int;
    status : Status;
  };

  public type OrderStatistics = {
    totalOrders : Nat;
    pendingOrders : Nat;
    inProgressOrders : Nat;
    completedOrders : Nat;
    deliveredOrders : Nat;
  };

  public type UserProfile = {
    name : Text;
    businessName : Text;
  };

  public type Employee = {
    principal : Principal;
    name : Text;
    role : AccessControl.UserRole;
  };

  // Stable storage using Maps
  let userProfiles = Map.empty<Principal, UserProfile>();
  let employees = Map.empty<Principal, Employee>();
  let orders = Map.empty<Nat, Order>();

  var repairEntries = List.empty<(Nat, RepairEntry)>();
  var nextOrderId = 1;

  private func isAdminInternal(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  private func filterOrdersByAssignment(ordersArray : [Order], caller : Principal) : [Order] {
    if (isAdminInternal(caller)) {
      ordersArray;
    } else {
      ordersArray.filter(func(order) { order.assignTo == caller });
    };
  };

  private func canAccessOrder(order : Order, caller : Principal) : Bool {
    isAdminInternal(caller) or order.assignTo == caller;
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Employee Management (Admin Only)
  public shared ({ caller }) func addEmployee(principal : Principal, name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admin can add employees");
    };

    let employee : Employee = {
      principal;
      name;
      role = #user;
    };

    employees.add(principal, employee);
    AccessControl.assignRole(accessControlState, caller, principal, #user);
  };

  public query ({ caller }) func getAllEmployees() : async [Employee] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admin can view employees");
    };

    let iter = employees.values();
    iter.toArray();
  };

  public query ({ caller }) func getEmployee(principal : Principal) : async ?Employee {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admin can view employee details");
    };
    employees.get(principal);
  };

  // Order Management
  public shared ({ caller }) func createOrder(orderInput : OrderInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create orders");
    };

    let order : Order = {
      id = nextOrderId;
      date = orderInput.date;
      customerName = orderInput.customerName;
      phoneNumber = orderInput.phoneNumber;
      material = orderInput.material;
      item = orderInput.item;
      orderType = orderInput.orderType;
      weightInfo = orderInput.weightInfo;
      amountInfo = orderInput.amountInfo;
      deliveryDate = orderInput.deliveryDate;
      assignTo = orderInput.assignTo;
      status = orderInput.status;
      remarks = orderInput.remarks;
    };

    orders.add(nextOrderId, order);
    nextOrderId += 1;
    order.id;
  };

  public query ({ caller }) func getOrder(id : Nat) : async ?Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let order = orders.get(id);
    switch (order) {
      case (null) { null };
      case (?o) {
        if (AccessControl.isAdmin(accessControlState, caller) or o.assignTo == caller) {
          ?o;
        } else {
          Runtime.trap("Unauthorized: You can only view orders assigned to you");
        };
      };
    };
  };

  public shared ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let ordersArray = orders.values().toArray();
    filterOrdersByAssignment(ordersArray, caller);
  };

  public shared ({ caller }) func searchOrdersByCustomer(name : Text) : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search orders");
    };

    let ordersArray = orders.values().toArray();
    let filteredOrders = ordersArray.filter(func(order) {
      order.customerName.contains(#text name);
    });
    filterOrdersByAssignment(filteredOrders, caller);
  };

  public query ({ caller }) func getNextOrderId() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view order information");
    };
    nextOrderId;
  };

  public shared ({ caller }) func updateOrder(id : Nat, updatedOrder : OrderInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update orders");
    };

    let existingOrder = orders.get(id);
    switch (existingOrder) {
      case (null) { Runtime.trap("Order not found") };
      case (?existing) {
        if (not canAccessOrder(existing, caller)) {
          Runtime.trap("Unauthorized: You can only update orders assigned to you");
        };

        if (not isAdminInternal(caller)) {
          if (updatedOrder.status != #completed and updatedOrder.status != existing.status) {
            Runtime.trap("Unauthorized: Employees can only update status to completed");
          };

          if (
            updatedOrder.date != existing.date or
            updatedOrder.customerName != existing.customerName or
            updatedOrder.phoneNumber != existing.phoneNumber or
            updatedOrder.item != existing.item or
            updatedOrder.deliveryDate != existing.deliveryDate or
            updatedOrder.assignTo != existing.assignTo or
            updatedOrder.remarks != existing.remarks
          ) {
            Runtime.trap("Unauthorized: Employees can only update status");
          };
        };

        let newOrder : Order = {
          id;
          date = updatedOrder.date;
          customerName = updatedOrder.customerName;
          phoneNumber = updatedOrder.phoneNumber;
          material = updatedOrder.material;
          item = updatedOrder.item;
          orderType = updatedOrder.orderType;
          weightInfo = updatedOrder.weightInfo;
          amountInfo = updatedOrder.amountInfo;
          deliveryDate = updatedOrder.deliveryDate;
          assignTo = updatedOrder.assignTo;
          status = updatedOrder.status;
          remarks = updatedOrder.remarks;
        };
        orders.add(id, newOrder);
      };
    };
  };

  public shared ({ caller }) func deleteOrder(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete orders");
    };
    orders.remove(id);
  };

  public shared ({ caller }) func filterOrdersByDateRange(startDate : Int, endDate : Int) : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can filter orders");
    };

    let ordersArray = orders.values().toArray();
    let filteredOrders = ordersArray.filter(func(order) {
      order.date >= startDate and order.date <= endDate
    });
    filterOrdersByAssignment(filteredOrders, caller);
  };

  public shared ({ caller }) func filterOrdersByStatus(status : Status) : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can filter orders");
    };

    let ordersArray = orders.values().toArray();
    let filteredOrders = ordersArray.filter(func(order) { order.status == status });
    filterOrdersByAssignment(filteredOrders, caller);
  };

  public shared ({ caller }) func filterAndSearchOrders(phoneNumberWhereCustomerName : Text) : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search orders");
    };

    let ordersArray = orders.values().toArray();
    let filteredOrders = ordersArray.filter(func(order) {
      order.phoneNumber.contains(#text phoneNumberWhereCustomerName) or order.customerName.contains(#text phoneNumberWhereCustomerName)
    });
    filterOrdersByAssignment(filteredOrders, caller);
  };

  public shared ({ caller }) func getOrderStatistics() : async OrderStatistics {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view statistics");
    };

    var pending = 0;
    var inProgress = 0;
    var completed = 0;
    var delivered = 0;

    let ordersArray = orders.values().toArray();
    let relevantOrders = filterOrdersByAssignment(ordersArray, caller);

    for (order in relevantOrders.values()) {
      switch (order.status) {
        case (#pending) { pending += 1 };
        case (#inProgress) { inProgress += 1 };
        case (#completed) { completed += 1 };
        case (#delivered) { delivered += 1 };
      };
    };

    {
      totalOrders = relevantOrders.size();
      pendingOrders = pending;
      inProgressOrders = inProgress;
      completedOrders = completed;
      deliveredOrders = delivered;
    };
  };

  public shared ({ caller }) func saveRepairEntry(repairInput : RepairInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save repair entries");
    };

    let repairEntry : RepairEntry = {
      date = repairInput.date;
      material = repairInput.material;
      item = repairInput.item;
      charges = repairInput.charges;
      assignTo = repairInput.assignTo;
      deliveryDate = repairInput.deliveryDate;
      status = repairInput.status;
    };

    let currentSize = repairEntries.size();
    let newEntry = (currentSize, repairEntry);
    repairEntries.add(newEntry);
  };

  public shared ({ caller }) func getAllRepairEntries() : async [RepairEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view repair entries");
    };

    let entriesArray = repairEntries.toArray();
    let entries = entriesArray.map(func((_, entry)) { entry });

    if (isAdminInternal(caller)) {
      entries;
    } else {
      entries.filter(func(entry) { entry.assignTo == caller });
    };
  };
};
