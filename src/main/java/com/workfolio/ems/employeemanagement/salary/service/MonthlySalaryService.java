
package com.workfolio.ems.employeemanagement.salary.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workfolio.ems.employeemanagement.salary.entity.MonthlySalary;
import com.workfolio.ems.employeemanagement.salary.repository.MonthlySalaryRepository;

@Service
public class MonthlySalaryService {

    private final MonthlySalaryRepository monthlySalaryRepository;

    public MonthlySalaryService(
            MonthlySalaryRepository monthlySalaryRepository) {

        this.monthlySalaryRepository = monthlySalaryRepository;
    }


    @Transactional
    public MonthlySalary createMonthlySalary(
            Long employeeId,
            MonthlySalary salary) {

        if (employeeId == null || employeeId <= 0) {
            throw new IllegalArgumentException("Invalid employee ID");
        }


        boolean alreadyExists =
                monthlySalaryRepository
                .findByEmployeeIdAndSalaryMonthAndSalaryYear(
                    employeeId,
                    salary.getSalaryMonth(),
                    salary.getSalaryYear()
                ).isPresent();

        if (alreadyExists) {
            throw new IllegalArgumentException(
                "Salary record already exists for this month");
        }


        salary.setEmployeeId(employeeId);


        calculateSalary(salary);


        String status = salary.getPaymentStatus();

        if (status == null || status.isBlank()) {
            status = "PENDING";
        }

        status = status.trim().toUpperCase();

        validatePaymentStatus(status);

        if ("PENDING".equals(status)) {
            salary.setPaymentDate(null);
        } else if (salary.getPaymentDate() == null) {
            throw new IllegalArgumentException(
                "Payment date is required for paid salary");
        }

        salary.setPaymentStatus(status);

        return monthlySalaryRepository.save(salary);
    }


    public List<MonthlySalary> getMonthlySalaries(Long employeeId) {

        return monthlySalaryRepository.findByEmployeeId(employeeId);
    }


    public MonthlySalary getMonthlySalary(
            Long employeeId,
            Integer month,
            Integer year) {

        return monthlySalaryRepository
                .findByEmployeeIdAndSalaryMonthAndSalaryYear(
                    employeeId, month, year
                )
                .orElseThrow(() ->
                    new RuntimeException(
                        "Monthly salary record not found"));
    }


    @Transactional
    public MonthlySalary updateMonthlySalary(
            Long employeeId,
            Long salaryId,
            MonthlySalary updatedDetails) {

        MonthlySalary existing =
                monthlySalaryRepository.findById(salaryId)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Monthly salary record not found"));


        if (!Objects.equals(existing.getEmployeeId(), employeeId)) {
            throw new IllegalArgumentException(
                "Salary record does not belong to this employee");
        }


        if ("PAID".equals(existing.getPaymentStatus())) {
            throw new IllegalArgumentException(
                "Paid salary records cannot be modified");
        }


        existing.setBasicSalary(updatedDetails.getBasicSalary());
        existing.setAllowances(updatedDetails.getAllowances());
        existing.setBonus(updatedDetails.getBonus());
        existing.setDeductions(updatedDetails.getDeductions());


        calculateSalary(existing);

        return monthlySalaryRepository.save(existing);
    }


    @Transactional
    public MonthlySalary markSalaryAsPaid(
            Long employeeId,
            Long salaryId,
            LocalDate paymentDate) {

        MonthlySalary existing =
                monthlySalaryRepository.findById(salaryId)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Monthly salary record not found"));


        if (!Objects.equals(existing.getEmployeeId(), employeeId)) {
            throw new IllegalArgumentException(
                "Salary record does not belong to this employee");
        }

        if (paymentDate == null) {
            throw new IllegalArgumentException(
                "Payment date is required");
        }

        if ("PAID".equals(existing.getPaymentStatus())) {
            throw new IllegalArgumentException(
                "Salary has already been marked as paid");
        }

        existing.setPaymentStatus("PAID");
        existing.setPaymentDate(paymentDate);

        return monthlySalaryRepository.save(existing);
    }


    private void calculateSalary(MonthlySalary salary) {

        BigDecimal basic = zeroIfNull(salary.getBasicSalary());
        BigDecimal allowances = zeroIfNull(salary.getAllowances());
        BigDecimal bonus = zeroIfNull(salary.getBonus());
        BigDecimal deductions = zeroIfNull(salary.getDeductions());


        if (basic.compareTo(BigDecimal.ZERO) < 0 ||
            allowances.compareTo(BigDecimal.ZERO) < 0 ||
            bonus.compareTo(BigDecimal.ZERO) < 0 ||
            deductions.compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                "Salary amounts cannot be negative");
        }


        BigDecimal grossSalary = basic
                .add(allowances)
                .add(bonus);


        BigDecimal netSalary = grossSalary.subtract(deductions);

        if (netSalary.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                "Deductions cannot exceed gross salary");
        }

        salary.setBasicSalary(basic);
        salary.setAllowances(allowances);
        salary.setBonus(bonus);
        salary.setDeductions(deductions);
        salary.setGrossSalary(grossSalary);
        salary.setNetSalary(netSalary);
    }


    private void validatePaymentStatus(String status) {

        if (!"PENDING".equals(status) && !"PAID".equals(status)) {
            throw new IllegalArgumentException(
                "Payment status must be PENDING or PAID");
        }
    }


    private BigDecimal zeroIfNull(BigDecimal amount) {

        return amount == null ? BigDecimal.ZERO : amount;
    }


    @Transactional
    public void deleteMonthlySalary(
            Long employeeId,
            Long salaryId) {

        MonthlySalary salary =
                monthlySalaryRepository.findById(salaryId)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Monthly salary record not found"));


        if (!Objects.equals(salary.getEmployeeId(), employeeId)) {
            throw new IllegalArgumentException(
                "Salary record does not belong to this employee");
        }


        if ("PAID".equals(salary.getPaymentStatus())) {
            throw new IllegalArgumentException(
                "Paid salary records cannot be deleted");
        }

        monthlySalaryRepository.delete(salary);
    }
}

