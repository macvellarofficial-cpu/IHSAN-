import React from 'react';
import { X, Printer, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { DonationRecord } from '../../types';
import { useI18n } from '../../i18n/I18nContext';
import { AnimatedModalShell, useCachedModalValue } from './MotionPrimitives';

interface ReceiptModalProps {
  receipt: DonationRecord | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose }) => {
  const { t, locale } = useI18n();
  const displayReceipt = useCachedModalValue(receipt);

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = displayReceipt
    ? new Date(displayReceipt.createdAt).toLocaleDateString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : '';

  return (
    <AnimatedModalShell
      isOpen={Boolean(receipt)}
      onClose={onClose}
      ariaLabel={t.modals.receipt.barTitle}
      maxWidthClass="max-w-2xl"
      overlayClassName="!bg-[#1A3020]/70 backdrop-blur-xs p-4 sm:p-6 print:bg-white print:p-0 print:static print:block"
      panelClassName="print:max-w-none print:shadow-none"
    >
      {displayReceipt && (
      <div className="bg-[#FDFCF8] w-full rounded-3xl shadow-2xl border border-[#E6E2D3] overflow-hidden relative print:rounded-none print:border-none print:shadow-none">

        {/* Modal Bar */}
        <div className="bg-[#1A3020] text-[#FDFCF8] px-6 py-3.5 flex items-center justify-between print:hidden border-b border-[#F27D26]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#F27D26]" />
            <span className="text-sm font-bold tracking-tight">{t.modals.receipt.barTitle}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.modals.receipt.printBtn}</span>
            </button>
            <button
              onClick={onClose}
              aria-label={t.common.close}
              className="text-[#E6E2D3] hover:text-[#FDFCF8] p-1 rounded-lg hover:bg-[#24422c] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt */}
        <div id="printable-receipt" className="p-6 sm:p-10 bg-[#FDFCF8] text-[#1A3020] space-y-6">

          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b-2 border-[#1A3020]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#E6E2D3] p-1 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src="/assets/aistudio/albernath_photo_4434a759.png"
                  alt={t.header.logoAlt}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-[#1A3020] tracking-tight uppercase">
                  {t.common.brandFull}
                </h1>
                <p className="text-xs text-[#5A5A40] font-medium">
                  {t.modals.donation.subtitle}
                </p>
                <p className="text-[11px] text-[#5A5A40]/80" dir="ltr">
                  info@albernathchildrensfoundation.org • +256771034023
                </p>
              </div>
            </div>

            <div className="text-start sm:text-end">
              <span className="inline-block px-2.5 py-1 bg-[#F5F2EA] text-[#1A3020] border border-[#E6E2D3] text-xs font-bold rounded-lg uppercase tracking-wider mb-1">
                {t.modals.receipt.officialReceiptBadge}
              </span>
              <p className="text-xs font-mono font-bold text-[#1A3020]">
                {displayReceipt.receiptNumber}
              </p>
              <p className="text-[11px] text-[#5A5A40]">{t.modals.receipt.datePrefix} {formattedDate}</p>
            </div>
          </div>

          {/* Acknowledgement */}
          <div className="bg-[#F5F2EA] p-4 rounded-2xl border border-[#E6E2D3] text-xs leading-relaxed text-[#1A3020]">
            <p className="font-semibold text-[#1A3020] mb-1">
              {t.modals.receipt.dearPrefix} {displayReceipt.donorName},
            </p>
            <p className="text-[#5A5A40]">
              {t.modals.receipt.ackBody}
            </p>
          </div>

          {/* Table */}
          <div className="border border-[#E6E2D3] rounded-2xl overflow-hidden text-xs">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-[#F5F2EA] text-[#1A3020] font-bold border-b border-[#E6E2D3]">
                  <th className="p-3">{t.modals.receipt.colDesc}</th>
                  <th className="p-3">{t.modals.receipt.colFreq}</th>
                  <th className="p-3">{t.modals.receipt.colRail}</th>
                  <th className="p-3 text-end">{t.modals.receipt.colAmount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2D3]">
                <tr>
                  <td className="p-3 font-semibold text-[#1A3020]">
                    {displayReceipt.fundCategory}
                    {displayReceipt.notes && (
                      <p className="text-[11px] font-normal text-[#5A5A40] mt-0.5">
                        {displayReceipt.notes}
                      </p>
                    )}
                  </td>
                  <td className="p-3 uppercase text-[#5A5A40] font-mono">
                    {displayReceipt.frequency === 'monthly' ? t.modals.receipt.monthlyCommit : t.modals.receipt.oneTimeGift}
                  </td>
                  <td className="p-3 text-[#5A5A40] uppercase font-mono text-[11px]">
                    {displayReceipt.paymentMethod.replace('_', ' ')}
                  </td>
                  <td className="p-3 text-end font-bold text-[#1A3020] text-sm">
                    {displayReceipt.currency} {displayReceipt.originalAmount.toLocaleString(locale)}
                  </td>
                </tr>
                <tr className="bg-[#F5F2EA]/60 font-bold">
                  <td colSpan={3} className="p-3 text-end text-[#5A5A40]">
                    {t.modals.receipt.totalUsdLabel}
                  </td>
                  <td className="p-3 text-end text-[#1A3020] text-base font-extrabold">
                    ${displayReceipt.amountUSD.toLocaleString(locale)} USD
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Audit Verification */}
          <div className="grid grid-cols-2 gap-4 text-xs text-[#5A5A40] border-t border-[#E6E2D3] pt-4">
            <div>
              <p className="font-semibold text-[#1A3020]">{t.modals.receipt.txRefLabel}</p>
              <p className="font-mono text-[11px] text-[#1A3020]">{displayReceipt.transactionReference}</p>
              <p className="font-semibold text-[#1A3020] mt-2">{t.modals.receipt.statusLabel}</p>
              <p className="inline-flex items-center gap-1 text-[#1A3020] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F27D26]" /> {t.modals.receipt.statusVerified}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#1A3020]">{t.modals.receipt.regStatusTitle}</p>
              <p className="text-[11px] text-[#5A5A40]">
                {t.modals.receipt.regStatusDesc}
              </p>
              <p className="text-[11px] text-[#5A5A40] mt-1">
                {t.modals.receipt.regNumberPrefix} <span className="font-mono font-semibold text-[#1A3020]">80034605161571</span>
              </p>
            </div>
          </div>

          {/* Official Seal */}
          <div className="pt-4 border-t border-dashed border-[#E6E2D3] flex items-center justify-between">
            <div className="text-[11px] text-[#5A5A40]">
              <p className="font-bold text-[#1A3020]">{t.modals.receipt.secretariatName}</p>
              <p>{t.modals.receipt.secretariatOffice}</p>
            </div>
            <div className="w-20 h-20 rounded-full border-2 border-[#1A3020]/40 flex items-center justify-center p-1 text-center text-[9px] font-bold text-[#1A3020] uppercase tracking-tighter">
              {t.common.brandShort}<br />Kampala<br />★ 2019 ★
            </div>
          </div>

        </div>

        {/* Footer actions */}
        <div className="p-4 bg-[#F5F2EA] border-t border-[#E6E2D3] flex justify-end gap-2 print:hidden">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#F27D26]" />
            <span>{t.modals.receipt.printPdfBtn}</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#E6E2D3] hover:bg-[#d8d3c2] text-[#1A3020] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            {t.modals.receipt.doneBtn}
          </button>
        </div>

      </div>
      )}
    </AnimatedModalShell>
  );
};

