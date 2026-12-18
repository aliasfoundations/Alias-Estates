import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function formatDisplayDate(iso) {
  if (!iso) return 'Select date';
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`;
}

function toIso(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function ContentRequestModal({ open, onClose, onCreate }) {
  const today = new Date();
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState('Reel');
  const [targetDate, setTargetDate] = useState('');
  const [notes, setNotes] = useState('');
  const [dateError, setDateError] = useState(false);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const pickerRef = useRef(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [pickerOpen]);

  if (!open) return null;

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayIso = toIso(today.getFullYear(), today.getMonth(), today.getDate());

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!targetDate) {
      setDateError(true);
      setPickerOpen(true);
      return;
    }
    if (!title.trim()) return;
    onCreate({
      id: `cnt-${Date.now()}`,
      format,
      targetDate,
      title: title.trim(),
      hook: 'Custom client request — hook in production.',
      caption: notes.trim() || 'Requested directly from your ALIAS Estates Client CRM.',
      duration: format === 'Carousel' ? '5 slides' : format === 'Story' ? '3 frames' : '0:45',
      status: 'Requested',
    });
    setTitle('');
    setTargetDate('');
    setNotes('');
    setDateError(false);
    setPickerOpen(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">New Content Request</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#FF184C] cursor-pointer"
              >
                <option value="Reel">Reel</option>
                <option value="Carousel">Carousel</option>
                <option value="Story">Story</option>
                <option value="Script">Script</option>
              </select>
            </div>

            <div className="relative" ref={pickerRef}>
              <label className="block text-xs font-medium text-gray-700 mb-1">Target Date</label>
              <button
                type="button"
                onClick={() => {
                  setPickerOpen((o) => !o);
                  setDateError(false);
                }}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm flex items-center justify-between gap-2 bg-white transition cursor-pointer ${
                  dateError
                    ? 'border-[#FF184C] ring-2 ring-[#FF184C]/15'
                    : pickerOpen
                    ? 'border-[#FF184C]'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className={targetDate ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                  {formatDisplayDate(targetDate)}
                </span>
                <CalendarDays className="w-4 h-4 text-[#FF184C] shrink-0" />
              </button>

              {pickerOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.14)] p-4 z-50">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-gray-900">
                      {MONTHS[viewMonth]} {viewYear}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={prevMonth}
                        className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 cursor-pointer transition"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={nextMonth}
                        className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 cursor-pointer transition"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-gray-400 mb-1.5">
                    {WEEKDAYS.map((w) => (
                      <div key={w} className="py-1">
                        {w}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center">
                    {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                      <div key={`pad-${idx}`} />
                    ))}
                    {Array.from({ length: daysInMonth }, (_, idx) => {
                      const day = idx + 1;
                      const iso = toIso(viewYear, viewMonth, day);
                      const isSelected = targetDate === iso;
                      const isToday = todayIso === iso;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => {
                            setTargetDate(iso);
                            setDateError(false);
                            setPickerOpen(false);
                          }}
                          className={`h-8 w-8 mx-auto rounded-full text-xs font-medium flex items-center justify-center transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#FF184C] text-white font-semibold shadow-sm shadow-[#FF184C]/30'
                              : isToday
                              ? 'bg-rose-50 text-[#FF184C] font-semibold'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => {
                        setTargetDate('');
                        setPickerOpen(false);
                      }}
                      className="text-xs font-medium text-gray-500 hover:text-gray-800 px-2 py-1 rounded-full cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setViewYear(today.getFullYear());
                        setViewMonth(today.getMonth());
                        setTargetDate(todayIso);
                        setDateError(false);
                        setPickerOpen(false);
                      }}
                      className="text-xs font-semibold text-[#FF184C] hover:bg-rose-50 px-3 py-1 rounded-full cursor-pointer transition"
                    >
                      Today
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Content Topic</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 3 buyer mistakes before closing"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Notes / Angles</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key highlights, target neighborhood, or CTA..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white cursor-pointer"
            >
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
