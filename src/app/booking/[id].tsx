import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { Card, CardContent } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import {
  acceptBooking,
  cancelBooking,
  completeBooking,
  createBookingIssue,
  declineBooking,
  getBooking,
  getBookingIssues,
  updateBookingPayment,
} from "../../api/bookings";
import { useAuth } from "../../hooks/useAuth";
import {
  completionProgress,
  getBookingPeriodEndInstant,
  isRentalPeriodEnded,
} from "../../lib/booking";
import { COLORS } from "../../theme/tokens";
import { Booking } from "../../types/api";

const ISSUE_CATEGORIES = [
  "Payment",
  "Item condition",
  "Scheduling",
  "Other",
] as const;

function formatApiError(error: unknown, fallback: string): string {
  const err = error as { response?: { data?: { message?: string } } };
  const msg = err.response?.data?.message;
  return typeof msg === "string" && msg.length > 0 ? msg : fallback;
}

export default function BookingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const updateBookingCache = (updatedBooking: Booking) => {
    queryClient.setQueryData(["booking", id], updatedBooking);
    ["renter", "owner"].forEach((role) => {
      queryClient.setQueryData<Booking[] | undefined>(
        ["bookings", user?.id, role],
        (existing) =>
          existing
            ? existing.map((item) =>
                item.id === updatedBooking.id ? updatedBooking : item,
              )
            : existing,
      );
    });
  };

  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [issueCategory, setIssueCategory] =
    useState<(typeof ISSUE_CATEGORIES)[number]>("Other");
  const [issueMessage, setIssueMessage] = useState("");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    "UNPAID" | "HOLD" | "PAID" | "FAILED"
  >("UNPAID");
  const [paymentRef, setPaymentRef] = useState("");

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => getBooking(id!),
    enabled: !!id,
  });

  const terminal =
    booking?.status === "DECLINED" || booking?.status === "CANCELLED";
  const issuesEnabled = !!booking && !terminal;

  const {
    data: issues = [],
    isLoading: issuesLoading,
    isError: issuesError,
    refetch: refetchIssues,
  } = useQuery({
    queryKey: ["booking", id, "issues"],
    queryFn: () => getBookingIssues(id!),
    enabled: !!id && issuesEnabled,
  });

  const { mutate: accept, isPending: isAccepting } = useMutation({
    mutationFn: acceptBooking,
    onSuccess: (updatedBooking) => {
      updateBookingCache(updatedBooking);
      Alert.alert("Success", "Booking accepted");
    },
  });

  const { mutate: decline, isPending: isDeclining } = useMutation({
    mutationFn: declineBooking,
    onSuccess: (updatedBooking) => {
      updateBookingCache(updatedBooking);
      Alert.alert("Success", "Booking declined");
    },
  });

  const { mutate: cancel, isPending: isCancelling } = useMutation({
    mutationFn: cancelBooking,
    onSuccess: (updatedBooking) => {
      updateBookingCache(updatedBooking);
      Alert.alert("Success", "Booking cancelled");
    },
  });

  const { mutate: complete, isPending: isCompleting } = useMutation({
    mutationFn: ({
      bookingId,
      party,
    }: {
      bookingId: string;
      party: "renter" | "owner";
    }) => completeBooking(bookingId, { party }),
    onSuccess: (updatedBooking) => {
      updateBookingCache(updatedBooking);
      Toast.show({ type: "success", text1: "Confirmation recorded" });
    },
    onError: (error: unknown) => {
      const message = formatApiError(
        error,
        "Could not record completion. Try again.",
      );
      Toast.show({ type: "error", text1: "Completion failed", text2: message });
    },
  });

  const { mutate: submitIssue, isPending: isSubmittingIssue } = useMutation({
    mutationFn: () =>
      createBookingIssue(id!, {
        category: issueCategory,
        message: issueMessage.trim(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking", id, "issues"] });
      setIssueModalOpen(false);
      setIssueMessage("");
      Toast.show({ type: "success", text1: "Issue reported" });
    },
    onError: (error: unknown) => {
      const message = formatApiError(error, "Could not submit issue.");
      Toast.show({ type: "error", text1: "Report failed", text2: message });
    },
  });

  const { mutate: updatePayment, isPending: isUpdatingPayment } = useMutation({
    mutationFn: () =>
      updateBookingPayment(id!, {
        paymentStatus,
        paymentReference: paymentRef.trim() || undefined,
      }),
    onSuccess: (updatedBooking) => {
      updateBookingCache(updatedBooking);
      setPaymentModalOpen(false);
      Toast.show({ type: "success", text1: "Payment updated" });
    },
    onError: (error: unknown) => {
      const message = formatApiError(error, "Could not update payment.");
      Toast.show({ type: "error", text1: "Update failed", text2: message });
    },
  });

  const rentalEnded = booking ? isRentalPeriodEnded(booking.endAt) : false;
  const progress = booking
    ? completionProgress(booking)
    : { renterDone: false, ownerDone: false, bothDone: false };

  const isOwner = booking?.listing?.ownerId === user?.id;
  const isRenter = booking ? booking.renterId === user?.id : false;
  const paymentReadyForAccept =
    booking?.paymentStatus === "HOLD" || booking?.paymentStatus === "PAID";

  const endInstantLabel = useMemo(() => {
    if (!booking) return "";
    try {
      return format(
        getBookingPeriodEndInstant(booking.endAt),
        "MMM d, yyyy h:mm a",
      );
    } catch {
      return "";
    }
  }, [booking]);

  const formatBookingDate = (date?: string, dateFormat = "MMM d") => {
    if (!date) return "Unknown date";
    try {
      return format(parseISO(date), dateFormat);
    } catch {
      return "Invalid date";
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "PENDING":
        return "default";
      case "CONFIRMED":
        return "secondary";
      case "DECLINED":
      case "CANCELLED":
        return "destructive";
      case "COMPLETED":
        return "default";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Pending";
      case "CONFIRMED":
        return "Accepted";
      case "DECLINED":
        return "Declined";
      case "CANCELLED":
        return "Canceled";
      case "COMPLETED":
        return "Completed";
      default:
        return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
    }
  };

  const openIssueModal = () => {
    setIssueCategory("Other");
    setIssueMessage("");
    setIssueModalOpen(true);
  };

  const onSubmitIssue = () => {
    if (!issueMessage.trim()) {
      Alert.alert("Message required", "Please describe the issue.");
      return;
    }
    submitIssue();
  };

  const openPaymentModal = () => {
    setPaymentStatus(booking?.paymentStatus || "UNPAID");
    setPaymentRef(booking?.paymentReference || "");
    setPaymentModalOpen(true);
  };

  if (isLoading || !booking) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color={COLORS.light.primary} />
      </View>
    );
  }

  const showCompletionSection =
    booking.status === "CONFIRMED" || booking.status === "COMPLETED";
  const showDuringRentalSection = booking.status === "CONFIRMED";
  return (
    <View className="flex-1 bg-white">
      <Stack.Screen options={{ title: "Booking Details" }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
        <Card className="mb-6">
          <CardContent className="p-4 space-y-2">
            <Text className="text-2xl font-bold text-black/95">
              {booking.listing?.title}
            </Text>
            <Badge
              variant={getStatusVariant(booking.status)}
              className="capitalize self-start"
            >
              {getStatusLabel(booking.status)}
            </Badge>
            <View className="flex-row justify-between py-2 border-b border-border">
              <Text className="text-notion-warm-gray-500">Dates</Text>
              <Text className="text-black/95">
                {formatBookingDate(booking.startAt, "MMM d")} -{" "}
                {formatBookingDate(booking.endAt, "MMM d, yyyy")}
              </Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-border">
              <Text className="text-notion-warm-gray-500">Total Price</Text>
              <Text className="font-bold text-black/95">
                ${booking.subtotal}
              </Text>
            </View>
            <View className="flex-row justify-between py-2">
              <Text className="text-notion-warm-gray-500">
                {isOwner ? "Renter" : "Host"}
              </Text>
              <Text className="text-black/95">
                {isOwner
                  ? [booking.renter?.firstName, booking.renter?.lastName]
                      .filter(Boolean)
                      .join(" ") || "Renter"
                  : booking.listing?.owner
                    ? `${booking.listing.owner.firstName} ${booking.listing.owner.lastName}`
                    : "Host"}
              </Text>
            </View>
          </CardContent>
        </Card>

        <Card className="mb-6 border border-amber-200 bg-amber-50">
          <CardContent className="p-4 space-y-2">
            <Text className="text-lg font-semibold text-amber-900">
              Booking guidance
            </Text>
            <Text className="text-sm text-amber-900 leading-6">
              We are not responsible for any damages. Payment must be on hold or
              paid before accepting a booking, and all payment arrangements
              should be confirmed directly with the other party.
            </Text>
          </CardContent>
        </Card>

        {(booking.status === "PENDING" ||
          booking.status === "CONFIRMED" ||
          booking.status === "COMPLETED") && (
          <Card className="mb-6 border border-notion-purple/15 bg-notion-purple/5">
            <CardContent className="p-4 space-y-2">
              <View className="flex-row justify-between items-center">
                <Text className="text-lg font-semibold text-black/95">
                  Payment (offline)
                </Text>
                {isOwner &&
                  (booking.status === "PENDING" ||
                    booking.status === "CONFIRMED") && (
                    <Button
                      variant="pill"
                      className="h-8 px-2 py-0"
                      onPress={openPaymentModal}
                    >
                      <Text className="text-xs font-medium">Update</Text>
                    </Button>
                  )}
              </View>
              <Text className="text-sm text-notion-warm-gray-600 leading-5">
                Pay the host directly using whatever method you agree on (cash,
                transfer, etc.). This app does not process card payments.
              </Text>
              {booking.paymentStatus ? (
                <View className="flex-row justify-between pt-2 border-t border-border mt-1">
                  <Text className="text-notion-warm-gray-500">
                    Recorded status
                  </Text>
                  <Text className="font-medium text-black/95">
                    {booking.paymentStatus}
                  </Text>
                </View>
              ) : null}
              {typeof booking.depositAmount === "number" ? (
                <View className="flex-row justify-between py-1">
                  <Text className="text-notion-warm-gray-500">Deposit</Text>
                  <Text className="text-black/95">
                    ${booking.depositAmount}
                  </Text>
                </View>
              ) : null}
              {booking.paymentReference ? (
                <View className="flex-row justify-between py-1">
                  <Text className="text-notion-warm-gray-500">Reference</Text>
                  <Text className="text-black/95 flex-1 text-right ml-2">
                    {booking.paymentReference}
                  </Text>
                </View>
              ) : null}
            </CardContent>
          </Card>
        )}

        {showDuringRentalSection ? (
          <Card className="mb-6">
            <CardContent className="p-4 space-y-3">
              <Text className="text-lg font-semibold text-black/95">
                During the rental
              </Text>
              <Text className="text-sm text-notion-warm-gray-600 leading-5">
                - Agree pickup and return time and place with the other party.
                {"\n"}- Inspect the item together when you meet.{"\n"}- Settle
                payment offline before or at handoff, as you arrange.{"\n"}-
                After the rental period ends, both sides must confirm below to
                close the booking.
              </Text>
            </CardContent>
          </Card>
        ) : null}

        {showCompletionSection ? (
          <Card className="mb-6">
            <CardContent className="p-4 space-y-4">
              <Text className="text-lg font-semibold text-black/95">
                Close the booking
              </Text>
              <Text className="text-sm text-notion-warm-gray-600 leading-5">
                After the rental window ends, the renter confirms return and the
                host confirms the rental is complete. Both steps are required.
              </Text>

              <View className="space-y-2">
                <View className="flex-row justify-between items-center py-2 border-b border-border">
                  <Text className="text-notion-warm-gray-600">
                    Renter confirmed
                  </Text>
                  <Text
                    className={
                      progress.renterDone
                        ? "font-semibold text-notion-purple"
                        : "text-notion-warm-gray-500"
                    }
                  >
                    {progress.renterDone
                      ? booking.completion?.renterConfirmedAt
                        ? format(
                            parseISO(booking.completion.renterConfirmedAt),
                            "MMM d, h:mm a",
                          )
                        : "Yes"
                      : "Pending"}
                  </Text>
                </View>
                <View className="flex-row justify-between items-center py-2 border-b border-border">
                  <Text className="text-notion-warm-gray-600">
                    Host confirmed
                  </Text>
                  <Text
                    className={
                      progress.ownerDone
                        ? "font-semibold text-notion-purple"
                        : "text-notion-warm-gray-500"
                    }
                  >
                    {progress.ownerDone
                      ? booking.completion?.ownerConfirmedAt
                        ? format(
                            parseISO(booking.completion.ownerConfirmedAt),
                            "MMM d, h:mm a",
                          )
                        : "Yes"
                      : "Pending"}
                  </Text>
                </View>
              </View>

              {!rentalEnded && booking.status === "CONFIRMED" ? (
                <Text className="text-sm text-notion-warm-gray-600">
                  Confirmations unlock after the rental ends
                  {endInstantLabel ? ` (${endInstantLabel})` : ""}.
                </Text>
              ) : null}

              {booking.status === "CONFIRMED" &&
              isRenter &&
              !progress.renterDone ? (
                <Button
                  onPress={() =>
                    complete({ bookingId: booking.id, party: "renter" })
                  }
                  disabled={!rentalEnded || isCompleting}
                >
                  {isCompleting ? "Saving..." : "Confirm return / rental ended"}
                </Button>
              ) : null}

              {booking.status === "CONFIRMED" &&
              isOwner &&
              !progress.ownerDone ? (
                <Button
                  onPress={() =>
                    complete({ bookingId: booking.id, party: "owner" })
                  }
                  disabled={!rentalEnded || isCompleting}
                >
                  {isCompleting ? "Saving..." : "Confirm rental completed"}
                </Button>
              ) : null}

              {booking.status === "COMPLETED" ? (
                <Text className="text-sm font-medium text-notion-purple">
                  This booking is complete. Thanks for using Lendly.
                </Text>
              ) : null}
            </CardContent>
          </Card>
        ) : null}

        {issuesEnabled ? (
          <Card className="mb-6">
            <CardContent className="p-4 space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-lg font-semibold text-black/95">
                  Issues
                </Text>
                <Button
                  variant="outline"
                  className="px-3 py-1"
                  onPress={openIssueModal}
                >
                  <Text className="text-sm font-medium text-black/95">
                    Report issue
                  </Text>
                </Button>
              </View>
              {issuesLoading ? (
                <ActivityIndicator color={COLORS.light.primary} />
              ) : issuesError ? (
                <View className="space-y-2">
                  <Text className="text-sm text-destructive">
                    Could not load issues.
                  </Text>
                  <Button variant="outline" onPress={() => refetchIssues()}>
                    <Text className="text-sm">Retry</Text>
                  </Button>
                </View>
              ) : issues.length === 0 ? (
                <Text className="text-sm text-notion-warm-gray-500">
                  No issues reported yet.
                </Text>
              ) : (
                <View className="space-y-3">
                  {issues.map((issue) => (
                    <View
                      key={issue.id}
                      className="rounded-lg border border-border p-3 bg-notion-warm-white"
                    >
                      <View className="flex-row justify-between mb-1">
                        <Text className="text-xs font-semibold text-notion-purple uppercase">
                          {issue.category || "General"}
                        </Text>
                        <Text className="text-xs text-notion-warm-gray-500">
                          {format(parseISO(issue.createdAt), "MMM d, h:mm a")}
                        </Text>
                      </View>
                      <Text className="text-sm text-black/90 leading-5">
                        {issue.message}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </CardContent>
          </Card>
        ) : null}

        <View className="space-y-4">
          {isOwner && booking.status === "PENDING" && (
            <>
              <Button
                onPress={() => accept(booking.id)}
                disabled={isAccepting || !paymentReadyForAccept}
              >
                {isAccepting ? "Accepting..." : "Accept Booking"}
              </Button>
              {!paymentReadyForAccept ? (
                <Text className="text-sm text-notion-warm-gray-500">
                  Booking acceptance requires the payment status to be HOLD or
                  PAID.
                </Text>
              ) : null}
              <Button
                onPress={() => decline(booking.id)}
                variant="destructive"
                disabled={isDeclining}
              >
                {isDeclining ? "Declining..." : "Decline Booking"}
              </Button>
            </>
          )}

          {((isOwner && booking.status === "CONFIRMED") ||
            (!isOwner &&
              (booking.status === "PENDING" ||
                booking.status === "CONFIRMED"))) && (
            <Button
              onPress={() => cancel(booking.id)}
              variant="destructive"
              disabled={isCancelling}
            >
              {isCancelling ? "Cancelling..." : "Cancel Booking"}
            </Button>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={issueModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIssueModalOpen(false)}
      >
        <View className="flex-1 justify-end">
          <Pressable
            className="flex-1 bg-black/40"
            onPress={() => setIssueModalOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close issue form"
          />
          <View className="bg-white rounded-t-2xl p-4 max-h-[85%]">
            <Text className="text-lg font-semibold text-black/95 mb-3">
              Report an issue
            </Text>
            <Text className="text-sm text-notion-warm-gray-600 mb-2">
              Category
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {ISSUE_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setIssueCategory(cat)}
                  className={`px-3 py-2 rounded-full border ${
                    issueCategory === cat
                      ? "border-notion-purple bg-notion-purple/10"
                      : "border-border bg-white"
                  }`}
                >
                  <Text
                    className={`text-sm ${
                      issueCategory === cat
                        ? "text-notion-purple font-medium"
                        : "text-black/80"
                    }`}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Input
              label="Details"
              multiline
              numberOfLines={4}
              value={issueMessage}
              onChangeText={setIssueMessage}
              placeholder="Describe what happened..."
              className="min-h-[100px] py-2"
              style={{ textAlignVertical: "top" }}
            />
            <View className="flex-row gap-3 mt-4">
              <Button
                variant="outline"
                className="flex-1"
                onPress={() => setIssueModalOpen(false)}
              >
                <Text className="text-center font-medium">Cancel</Text>
              </Button>
              <Button
                className="flex-1"
                onPress={onSubmitIssue}
                disabled={isSubmittingIssue}
              >
                <Text className="text-center font-medium text-white">
                  {isSubmittingIssue ? "Sending..." : "Submit"}
                </Text>
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={paymentModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPaymentModalOpen(false)}
      >
        <View className="flex-1 justify-end">
          <Pressable
            className="flex-1 bg-black/40"
            onPress={() => setPaymentModalOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close payment form"
          />
          <View className="bg-white rounded-t-2xl p-4 max-h-[85%] pb-8">
            <Text className="text-lg font-semibold text-black/95 mb-3">
              Update Payment Status
            </Text>
            <Text className="text-sm text-notion-warm-gray-600 mb-2">
              Status
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {["UNPAID", "HOLD", "PAID", "FAILED"].map((status) => (
                <Pressable
                  key={status}
                  onPress={() => setPaymentStatus(status as any)}
                  className={`px-3 py-2 rounded-full border ${
                    paymentStatus === status
                      ? "border-notion-purple bg-notion-purple/10"
                      : "border-border bg-white"
                  }`}
                >
                  <Text
                    className={`text-sm ${
                      paymentStatus === status
                        ? "text-notion-purple font-medium"
                        : "text-black/80"
                    }`}
                  >
                    {status}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Input
              label="Payment Reference (optional)"
              value={paymentRef}
              onChangeText={setPaymentRef}
              placeholder="e.g. Cash, Zelle ID..."
              className="mb-4"
            />
            <View className="flex-row gap-3 mt-4">
              <Button
                variant="outline"
                className="flex-1"
                onPress={() => setPaymentModalOpen(false)}
              >
                <Text className="text-center font-medium">Cancel</Text>
              </Button>
              <Button
                className="flex-1"
                onPress={() => updatePayment()}
                disabled={isUpdatingPayment}
              >
                <Text className="text-center font-medium text-white">
                  {isUpdatingPayment ? "Saving..." : "Save"}
                </Text>
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
