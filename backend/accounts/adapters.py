from allauth.account.adapter import DefaultAccountAdapter
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter


class AccountAdapter(DefaultAccountAdapter):
    def save_user(self, request, user, form, commit=True):
        user = super().save_user(request, user, form, commit=False)
        name = ''
        data = getattr(form, 'cleaned_data', {}) or {}
        if 'name' in data:
            name = data.get('name') or ''
        if not name:
            name = ' '.join(p for p in [user.first_name, user.last_name] if p).strip()
        if name:
            user.name = name
        if commit:
            user.save()
        return user


class SocialAccountAdapter(DefaultSocialAccountAdapter):
    AVATAR_KEYS = (
        'picture',
        'avatar_url',
        'avatar',
        'profile_image_url',
    )

    def _extract_avatar(self, sociallogin):
        extra = (sociallogin.account.extra_data or {}) if sociallogin.account else {}
        for key in self.AVATAR_KEYS:
            value = extra.get(key)
            if isinstance(value, str) and value:
                return value
            if isinstance(value, dict):
                url = value.get('url')
                if isinstance(url, str) and url:
                    return url
                data = value.get('data')
                if isinstance(data, dict) and isinstance(data.get('url'), str):
                    return data['url']
        return None

    def populate_user(self, request, sociallogin, data):
        user = super().populate_user(request, sociallogin, data)
        # X and Instagram do not return an email. Synthesize a stable, unique
        # address so our email-based User model can persist the account.
        if not getattr(user, 'email', ''):
            provider = (getattr(sociallogin.account, 'provider', 'social') or 'social').replace('_', '-')
            uid = str(getattr(sociallogin.account, 'uid', '') or '').strip()
            user.email = f'{provider}-{uid}@social.travelhub.com'
        name = data.get('name') or ''
        if not name:
            name = ' '.join(p for p in [data.get('first_name'), data.get('last_name')] if p).strip()
        if name:
            user.name = name
        avatar = self._extract_avatar(sociallogin)
        if avatar:
            user.avatar = avatar
        return user

    def save_user(self, request, sociallogin, form=None):
        user = super().save_user(request, sociallogin, form=form)
        if not user.avatar:
            user.avatar = self._extract_avatar(sociallogin)
        if not user.name:
            user.name = user.email.split('@')[0] if user.email else ''
        user.save()
        return user
