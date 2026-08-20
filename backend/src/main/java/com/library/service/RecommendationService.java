package com.library.service;

import com.library.dto.book.BookDto;
import com.library.entity.Book;
import com.library.entity.IssueTransaction;
import com.library.repository.BookRepository;
import com.library.repository.IssueTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final BookRepository bookRepository;
    private final IssueTransactionRepository issueTransactionRepository;
    private final BookService bookService;

    @Transactional(readOnly = true)
    public List<BookDto> getRecommendationsForMember(Long memberId, int limit) {
        // Fetch past borrowing history
        List<IssueTransaction> history = issueTransactionRepository.findByMemberId(memberId, PageRequest.of(0, 50)).getContent();

        Set<Long> alreadyReadBookIds = history.stream()
                .map(t -> t.getBookCopy().getBook().getId())
                .collect(Collectors.toSet());

        Set<Long> preferredCategoryIds = history.stream()
                .map(t -> t.getBookCopy().getBook().getCategory())
                .filter(Objects::nonNull)
                .map(c -> c.getId())
                .collect(Collectors.toSet());

        List<Book> recommended = new ArrayList<>();

        // 1. Books from favorite categories
        for (Long catId : preferredCategoryIds) {
            List<Book> catBooks = bookRepository.searchBooks(null, catId, null, null, true, PageRequest.of(0, 5)).getContent();
            for (Book b : catBooks) {
                if (!alreadyReadBookIds.contains(b.getId()) && !recommended.contains(b)) {
                    recommended.add(b);
                }
                if (recommended.size() >= limit) break;
            }
            if (recommended.size() >= limit) break;
        }

        // 2. Fill remaining with most popular books
        if (recommended.size() < limit) {
            List<Book> popular = bookRepository.findMostBorrowedBooks(PageRequest.of(0, limit));
            for (Book b : popular) {
                if (!alreadyReadBookIds.contains(b.getId()) && !recommended.contains(b)) {
                    recommended.add(b);
                }
                if (recommended.size() >= limit) break;
            }
        }

        // 3. Fallback to recently added books if still empty
        if (recommended.size() < limit) {
            List<Book> recent = bookRepository.findRecentlyAddedBooks(PageRequest.of(0, limit));
            for (Book b : recent) {
                if (!alreadyReadBookIds.contains(b.getId()) && !recommended.contains(b)) {
                    recommended.add(b);
                }
                if (recommended.size() >= limit) break;
            }
        }

        return recommended.stream().map(bookService::mapToDto).toList();
    }
}
