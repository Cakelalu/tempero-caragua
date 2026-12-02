import { useTranslation } from "react-i18next";

interface BanirContaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BanirContaModal({
  isOpen,
  onClose,
  onSuccess,
}: BanirContaModalProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div>
      {/* Conteúdo do modal BanirConta */}
      <button type="button" onClick={onClose}>
        {t("fechar", { defaultValue: "Fechar" })}
      </button>
    </div>
  );
}
