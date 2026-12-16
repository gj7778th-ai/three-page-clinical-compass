# Use vitaclined.com for the app

vitaclined.com is not owned by anyone yet and can be bought for $11.87 a year (same price on renewal).

## Steps
1. You buy vitaclined.com through the purchase card (you review and approve the payment yourself).
2. Lovable connects it to this app and sets up the address records automatically.
3. Make vitaclined.com the main address, so the old lovable.app address forwards to it.
4. Publish the app, then check the domain status until it shows as connected with a secure (https) connection.
5. Update anything that names the old address: sign-in return addresses and the payment return page, so sign-in and checkout keep working on the new address.

## Technical details
- Purchase via registrar_domain--show_domain_purchase with this project's id; status via domain_status--check_domain_status.
- Add the new domain to allowed sign-in redirect URLs; checkout return_url already uses window.location.origin, so it follows the domain.
