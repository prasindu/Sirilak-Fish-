import { Mail, MessageSquare } from 'lucide-react'
import { useState } from 'react'
import { Modal } from '../../../components/ui/UI.jsx'
import Logo from '../../../components/brand/Logo.jsx'
import { areaById } from '../../../data/catalog.js'
import { dshort, kg, lkr } from '../../../lib/format.js'

// What the customer receives after ordering: the confirmation email and SMS, shown as they would look.
export default function MessagePreview({ order }) {
  const [open, setOpen] = useState(null)
  const area = areaById[order.customer.area]?.name
  const sms = `Sirilak Sea Food: Order ${order.no} is confirmed. Total ${lkr(order.total)}. Delivery ${dshort(order.slot.date)} ${order.slot.time} to ${area}. Track: sirilak.lk/#order-${order.no}`
  return (
    <>
      <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
        {order.customer.email && <button onClick={() => setOpen('email')} className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 font-semibold hover:bg-ice"><Mail size={14} className="text-royal" /> See the email to {order.customer.email}</button>}
        <button onClick={() => setOpen('sms')} className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 font-semibold hover:bg-ice"><MessageSquare size={14} className="text-royal" /> See the SMS to {order.customer.phone}</button>
      </div>
      <Modal open={open === 'email'} onClose={() => setOpen(null)} title="Confirmation email" wide>
        <div className="overflow-hidden rounded-2xl border border-line text-left">
          <div className="border-b border-line bg-surface px-5 py-3 text-sm">
            <p><span className="text-muted">From</span> Sirilak Sea Food &lt;orders@sirilak.lk&gt;</p>
            <p><span className="text-muted">To</span> {order.customer.email}</p>
            <p className="font-bold">Your order {order.no} is confirmed</p>
          </div>
          <div className="bg-white p-6 text-[#1b1f33]">
            <Logo markClass="h-9" seaClass="h-4" />
            <h3 className="mt-6 text-2xl font-extrabold">Thank you, {order.customer.name.split(' ')[0]}.</h3>
            <p className="mt-1 text-[#4b587e]">We’ve got your order and we’ll start cleaning your fish soon.</p>
            <table className="mt-5 w-full text-sm">
              <tbody>
                {order.items.map((x, i) => (
                  <tr key={i} className="border-b border-[#e6eaf5]"><td className="py-2">{x.name} <span className="text-[#6b7699]">· {x.cutLabel} · {kg(x.weight)}</span></td><td className="tnum py-2 text-right">{lkr(x.lineTotal)}</td></tr>
                ))}
                <tr><td className="py-2 text-[#6b7699]">Delivery</td><td className="tnum py-2 text-right">{order.deliveryFee ? lkr(order.deliveryFee) : 'Free'}</td></tr>
                <tr className="font-extrabold"><td className="py-2">Total</td><td className="tnum py-2 text-right">{lkr(order.total)}</td></tr>
              </tbody>
            </table>
            <div className="mt-5 rounded-xl bg-[#eef3fc] p-4 text-sm">
              <p className="font-bold">Delivery</p>
              <p>{order.customer.address}, {area}</p>
              <p>{dshort(order.slot.date)}, {order.slot.time} · {order.payment.method === 'COD' ? 'Pay cash on delivery' : 'Paid online'}</p>
            </div>
            <span className="mt-5 inline-block rounded-full bg-[#344a92] px-5 py-2.5 text-sm font-bold text-white">Track your order</span>
            <p className="mt-6 text-xs text-[#6b7699]">Sirilak Seafood (Pvt) Ltd, No. 60 Denzil Kobbekaduwa Mawatha, Battaramulla · 011 2 888 000</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted">Demo preview. In the live system this email is sent automatically.</p>
      </Modal>
      <Modal open={open === 'sms'} onClose={() => setOpen(null)} title="Confirmation SMS">
        <div className="mx-auto max-w-xs rounded-[32px] bg-[#0d1840] p-3">
          <div className="rounded-[24px] bg-[#f2f4f9] p-4">
            <p className="text-center text-xs font-semibold text-[#6b7699]">SIRILAK · now</p>
            <p className="mt-3 rounded-2xl rounded-bl-md bg-white p-3 text-sm leading-snug text-[#1b1f33] shadow-sm">{sms}</p>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-muted">Demo preview. In the live system this SMS is sent automatically.</p>
      </Modal>
    </>
  )
}
