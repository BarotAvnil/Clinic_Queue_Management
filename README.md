# Clinic Queue Management System

This is a simple system build to manage patient queues in a clinic. It helps the receptionist track who's waiting, lets doctors manage their appointments and write prescriptions, and gives patients a way to see their reports.

## What it does

- **Login**: Different access for Admin, Doctors, Receptionists, and Patients.
- **Receptionist**: Can manage the patient flow and open the TV display.
- **Doctor Area**: See the queue, write prescriptions, and save diagnostic reports.
- **Patient Portal**: Patients can log in to check their appointments and download their reports.
- **TV Display**: A simple screen designed to be shown in the waiting room for patients to see their token numbers.

## How to run it

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open your browser at `http://localhost:3000`

## Project Details

- Built with **Next.js** and **Tailwind CSS**.
- Uses **Shadcn UI** for the design.
- Data is fetched from a cloud backend API.
- Reusable components used for tables and layouts to keep the code clean.
