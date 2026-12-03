import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import ConfirmModal from "../components/ui/ConfirmModal";
import Modal from "../components/ui/Modal";
import OrderDetail from "../features/orders/components/OrderDetail";
import orderService from "../features/orders/services/orderService";
import OrderList from "../features/orders/components/OrderList";
import OrderStatusForm from "../features/orders/components/OrderStatusForm";
import useOrders from "../features/orders/hooks/useOrders";

export default function OrderPage() {
  const data = useOrders();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const detailRequest = useRef(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  useEffect(() => () => detailRequest.current?.abort(), []);
  const loadOrder = async (order, mode) => {
    detailRequest.current?.abort();
    const controller = new AbortController();
    detailRequest.current = controller;
    setSelectedOrder(order); setDetail(null); setDetailError(""); setDetailLoading(true);
    setIsDetailOpen(mode === "detail"); setIsStatusOpen(mode === "status");
    try {
      const response = await orderService.getById(order.id, controller.signal);
      if (!response.data?.id) throw new Error("Order details are unavailable.");
      if (!controller.signal.aborted) setDetail(response.data);
    } catch (error) {
      if (!controller.signal.aborted) setDetailError(error.response?.data?.message || error.message);
    } finally { if (!controller.signal.aborted) setDetailLoading(false); }
  };
  const detailFeedback = mode => detailLoading ? <p role="status" className="py-12 text-center text-sm text-slate-500">Loading current order...</p>
    : detailError ? <div role="alert" className="space-y-3 py-6 text-sm text-red-600"><p>{detailError}</p><Button variant="secondary" onClick={() => loadOrder(selectedOrder, mode)}>Retry</Button></div> : null;

  const handleView = order => loadOrder(order, "detail");
  const handleUpdateStatus = order => loadOrder(order, "status");

  const handleCancel = (order) => {
    setSelectedOrder(order);
    setIsCancelOpen(true);
  };

  // Await the server before closing; failures keep the entered values available.
  const handleSubmitStatus = async (formData) => {
    if (!selectedOrder || pending.current) return;
    pending.current = true;
    setSaving(true);
    try {
      const response = formData.status === "CANCELLED"
        ? await data.cancelOrder(selectedOrder.id, formData.note)
        : await data.updateOrder(selectedOrder.id, formData);
      setIsStatusOpen(false);
      setSelectedOrder(null);
      toast.success(response?.message || "Order status updated.");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to update order.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  // Prevent duplicate cancellation and do not invent a refunded payment state.
  const handleConfirmCancel = async () => {
    if (!selectedOrder || pending.current) return;
    pending.current = true;
    setSaving(true);
    try {
      const response = await data.cancelOrder(selectedOrder.id);
      setIsCancelOpen(false);
      setSelectedOrder(null);
      toast.success(response?.message || "Order cancelled.");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to cancel order.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <Header title="Orders" subtitle="Manage customer orders and fulfillment" />
      {data.error && <div role="alert" className="flex items-center gap-3 text-sm text-red-500">
        <p>{data.error}</p><Button variant="secondary" size="sm" onClick={data.refresh}>Retry</Button>
      </div>}

      <OrderList
        {...data}
        onView={handleView}
        onUpdateStatus={handleUpdateStatus}
        onCancel={handleCancel}
      />

      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title="Order Details"
        size="xl"
      >
        {detailFeedback("detail")}
        {detail && !detailLoading && !detailError && <OrderDetail order={detail} />}
      </Modal>

      <Modal
        isOpen={isStatusOpen}
        onClose={() => { if (!pending.current) setIsStatusOpen(false); }}
        title="Update Order Status"
      >
        {detailFeedback("status")}
        {detail && !detailLoading && !detailError && <OrderStatusForm
          key={detail.id}
          statusOptions={data.changeStatusOptions}
          loading={data.filtersLoading || saving}
          order={detail}
          onSubmit={handleSubmitStatus}
          onCancel={() => { if (!pending.current) setIsStatusOpen(false); }}
        />}
      </Modal>

      <ConfirmModal
        isOpen={isCancelOpen}
        onClose={() => { if (!pending.current) setIsCancelOpen(false); }}
        loading={saving}
        onConfirm={handleConfirmCancel}
        title="Cancel Order"
        message={`Are you sure you want to cancel "${selectedOrder?.orderNo}"? This keeps the order history record.`}
      />
    </div>
  );
}

function Header({ title, subtitle, children }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-[#202923]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#647067]">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
