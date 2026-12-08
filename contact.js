"use strict";

(() => {
  const panel = document.getElementById("contact-composer");
  if (!panel) return;

  const get = (id) => panel.querySelector("#" + id);
  const fields = get("composer-fields");
  const subject = get("composer-subject");
  const availability = get("composer-availability");
  const generate = get("composer-generate");
  const result = get("composer-result");
  const message = get("composer-message");
  const copy = get("composer-copy");
  const status = get("composer-status");
  if (![fields, subject, availability, generate, result, message, copy, status].every(Boolean)) return;

  // Χρησιμοποιούμε μόνο έτοιμες φράσεις, όχι προσωπικά στοιχεία.
  const texts = new Map([
    ["appointment", "Θα ήθελα να μάθω αν υπάρχει διαθεσιμότητα για μια πρώτη συνάντηση."],
    ["individual", "Θα ήθελα λίγες πληροφορίες για τις ατομικές συνεδρίες και τη διαθεσιμότητα."],
    ["couples", "Θα ήθελα λίγες πληροφορίες για τις συνεδρίες ζεύγους και τη διαθεσιμότητα."],
    ["group", "Θα ήθελα να μάθω αν υπάρχει διαθέσιμη ομάδα ή προγραμματίζεται κάποια νέα ομάδα."]
  ]);
  const preferences = new Map([
    ["morning", "Με εξυπηρετούν περισσότερο οι πρωινές ώρες."],
    ["afternoon", "Με εξυπηρετούν περισσότερο οι απογευματινές ώρες."]
  ]);

  function clearResult() {
    result.hidden = true;
    message.value = "";
    status.textContent = "";
  }

  [subject, availability].forEach((field) => field.addEventListener("change", clearResult));
  generate.addEventListener("click", () => {
    if (!texts.has(subject.value)) {
      subject.focus();
      subject.reportValidity();
      status.textContent = "Επιλέξτε ένα θέμα για το μήνυμα.";
      return;
    }
    message.value = [
      "Γεια σας,",
      texts.get(subject.value),
      preferences.get(availability.value),
      "Ευχαριστώ πολύ."
    ].filter(Boolean).join("\n\n");
    result.hidden = false;
    status.textContent = "Το μήνυμα είναι έτοιμο για αντιγραφή. Δεν έχει αποσταλεί.";
  });

  copy.addEventListener("click", async () => {
    if (!message.value || result.hidden) return;
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = "Το μήνυμα αντιγράφηκε. Δεν έχει αποσταλεί.";
    } catch {
      message.focus();
      message.select();
      status.textContent = "Επιλέξαμε το κείμενο. Χρησιμοποιήστε την αντιγραφή της συσκευής σας.";
    }
  });

  // Δεν υπάρχει αποστολή. Η JavaScript ενεργοποιεί μόνο τη σύνταξη του κειμένου.
  clearResult();
  // Αν ήρθατε από μια υπηρεσία, προεπιλέγεται μόνο γνωστό θέμα.
  function preselect() {
    const topic = location.hash.slice(1);
    subject.value = texts.has(topic) ? topic : "";
    clearResult();
  }
  preselect();
  window.addEventListener("hashchange", preselect);
  fields.disabled = false;
})();
