package ar.uba.fi.ingsoft1.product_example.user.account_activate;

import org.springframework.data.repository.CrudRepository;

public interface AccountActivationTokenRepository extends CrudRepository<AccountActivationToken, String> {
}
