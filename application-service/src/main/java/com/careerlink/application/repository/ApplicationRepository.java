package com.careerlink.application.repository;

import com.careerlink.application.entity.Application;
import com.careerlink.application.entity.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUserId(Long userId);
    List<Application> findByJobId(Long jobId);
    List<Application> findByJobIdAndStatus(Long jobId, ApplicationStatus status);
    List<Application> findByUserIdAndStatus(Long userId, ApplicationStatus status);
    Optional<Application> findByJobIdAndUserId(Long jobId, Long userId);
    boolean existsByJobIdAndUserId(Long jobId, Long userId);
    List<Application> findByJobIdIn(List<Long> jobIds);
}
